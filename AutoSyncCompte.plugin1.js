/**
 * @name AutoSyncCompte
 * @author Raggap14
 * @description Synchronise CSS et configs BetterDiscord en direct pour le meme compte Discord.
 * @version 1.3.0
 */

const fs = require("fs");
const path = require("path");

const API_BASE = ["https://api.", "github", ".com/gists/"].join("");

module.exports = class AutoSyncCompte {
  constructor() {
    this.bdFolder = path.resolve(BdApi.Plugins.folder, "..");
    this.pluginsFolder = BdApi.Plugins.folder;
    this.customCssFile = path.join(this.bdFolder, "data", "stable", "custom.css");
    this.watchers = [];
    this.timer = null;
    this.isApplying = false;
  }

  getCredentials() {
    const gistId = (BdApi.Data.load("AutoSyncCompte", "gistId") || "").trim();
    const token = (BdApi.Data.load("AutoSyncCompte", "githubToken") || "").trim();
    return { gistId, token };
  }

  getApiUrl(gistId) {
    return `${API_BASE}${encodeURIComponent(gistId)}`;
  }

  getUserId() {
    const UserStore = BdApi.Webpack.getStore("UserStore");
    return UserStore?.getCurrentUser()?.id || null;
  }

  async start() {
    const { gistId, token } = this.getCredentials();
    if (!gistId || !token) {
      BdApi.UI.showToast(
        "AutoSyncCompte : renseigne ton GIST_ID et ton token GitHub dans les parametres du plugin.",
        { type: "warning" }
      );
      return;
    }

    const userId = this.getUserId();
    if (!userId) return;

    await this.recupererSiMemeCompte(userId);
    this.surveillerModifs(userId);
  }

  stop() {
    for (const w of this.watchers) w.close();
    this.watchers = [];
    clearTimeout(this.timer);
  }

  lirePackLocal() {
    const configs = {};
    for (const file of fs.readdirSync(this.pluginsFolder)) {
      if (file === "AutoSyncCompte.config.json") continue;
      if (file.endsWith(".config.json")) {
        configs[file] = fs.readFileSync(path.join(this.pluginsFolder, file), "utf8");
      }
    }
    const customCss = fs.existsSync(this.customCssFile)
      ? fs.readFileSync(this.customCssFile, "utf8")
      : "";
    return { customCss, configs, updatedAt: Date.now() };
  }

  async envoyer(userId) {
    if (this.isApplying) return;
    const { gistId, token } = this.getCredentials();
    if (!gistId || !token) return;

    try {
      const apiUrl = this.getApiUrl(gistId);
      const res = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        BdApi.UI.showToast(`Erreur lecture Gist (${res.status})`, { type: "error" });
        return;
      }
      const gist = await res.json();
      const allAccounts = JSON.parse(gist.files?.["pack.json"]?.content || "{}");
      allAccounts[userId] = this.lirePackLocal();

      const patchRes = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          files: { "pack.json": { content: JSON.stringify(allAccounts) } }
        })
      });
      if (!patchRes.ok) {
        BdApi.UI.showToast(`Erreur envoi Gist (${patchRes.status})`, { type: "error" });
        return;
      }
      BdApi.UI.showToast("Modifs synchronisees pour ton compte", { type: "success" });
    } catch (err) {
      BdApi.UI.showToast("AutoSyncCompte : echec de synchronisation", { type: "error" });
    }
  }

  async recupererSiMemeCompte(userId) {
    const { gistId, token } = this.getCredentials();
    if (!gistId || !token) return;

    try {
      const res = await fetch(this.getApiUrl(gistId), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        BdApi.UI.showToast(`Erreur lecture Gist (${res.status})`, { type: "error" });
        return;
      }
      const gist = await res.json();
      const allAccounts = JSON.parse(gist.files?.["pack.json"]?.content || "{}");
      const remote = allAccounts[userId];
      if (!remote) {
        await this.envoyer(userId);
        return;
      }

      this.isApplying = true;
      fs.mkdirSync(path.dirname(this.customCssFile), { recursive: true });
      fs.writeFileSync(this.customCssFile, remote.customCss || "", "utf8");
      for (const [file, content] of Object.entries(remote.configs || {})) {
        const safeName = path.basename(file);
        if (safeName === "AutoSyncCompte.config.json") continue;
        fs.writeFileSync(path.join(this.pluginsFolder, safeName), content, "utf8");
      }
      setTimeout(() => { this.isApplying = false; }, 1500);
      BdApi.UI.showToast("Pack recupere pour ce compte !", { type: "info" });
    } catch (err) {
      BdApi.UI.showToast("AutoSyncCompte : impossible de lire le Gist", { type: "error" });
    }
  }

  surveillerModifs(userId) {
    const planifierEnvoi = () => {
      if (this.isApplying) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.envoyer(userId), 1500);
    };
    if (fs.existsSync(this.customCssFile)) {
      this.watchers.push(fs.watch(this.customCssFile, planifierEnvoi));
    }
    this.watchers.push(fs.watch(this.pluginsFolder, (_, file) => {
      if (
        file &&
        file.endsWith(".config.json") &&
        file !== "AutoSyncCompte.config.json"
      ) {
        planifierEnvoi();
      }
    }));
  }

  getSettingsPanel() {
    const wrap = document.createElement("div");
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "10px";
    wrap.style.color = "#ffffff";

    const current = this.getCredentials();

    const makeField = (labelText, placeholder, value, type = "text") => {
      const group = document.createElement("label");
      group.style.display = "flex";
      group.style.flexDirection = "column";
      group.style.gap = "4px";
      group.style.fontSize = "13px";
      group.textContent = labelText;

      const input = document.createElement("input");
      input.type = type;
      input.placeholder = placeholder;
      input.value = value;
      input.style.padding = "8px";
      input.style.borderRadius = "6px";
      input.style.border = "1px solid rgba(255,255,255,0.2)";
      input.style.background = "rgba(0,0,0,0.35)";
      input.style.color = "#ffffff";

      group.appendChild(input);
      return { group, input };
    };

    const gistField = makeField(
      "ID du Gist prive (contenant pack.json)",
      "Ex: a1b2c3d4e5f6...",
      current.gistId,
      "text"
    );
    const tokenField = makeField(
      "Token GitHub classic (permission gist uniquement)",
      "ghp_...",
      current.token,
      "password"
    );

    const btnSave = document.createElement("button");
    btnSave.type = "button";
    btnSave.textContent = "Enregistrer et synchroniser";
    btnSave.style.padding = "8px 14px";
    btnSave.style.borderRadius = "6px";
    btnSave.style.border = "none";
    btnSave.style.background = "#5865f2";
    btnSave.style.color = "#ffffff";
    btnSave.style.cursor = "pointer";
    btnSave.style.alignSelf = "flex-start";

    btnSave.onclick = async () => {
      BdApi.Data.save("AutoSyncCompte", "gistId", gistField.input.value.trim());
      BdApi.Data.save("AutoSyncCompte", "githubToken", tokenField.input.value.trim());
      this.stop();
      await this.start();
    };

    wrap.append(gistField.group, tokenField.group, btnSave);
    return wrap;
  }
};
