# AutoSyncCompte-BetterDiscord
Plugin BetterDiscord qui synchronise automatiquement ton CSS personnalisé et les configurations de tes plugins (.config.json) entre plusieurs PC pour le même compte Discord, via un Gist privé GitHub.
# AutoSyncCompte (BetterDiscord)

**Auteur :** Raggap14  
**Version :** 1.3.0
![Tuto AutoSyncCompte en 8 étapes](tuto.png)

LIEN --- 
Créer le Gist secret --- https://www.google.com/goto?url=CAESUwHEIkXXcoTv6cj0vmhCoG9cgoQue1HtyGKegp83Poe8NbMlO50imLhLjLvfg5CGuLlFNbP1oFe2WqnR069x7jUBT_d1mgU3kEXwFUyUC0a06qFt&gsessionid=KHsp2KX1iK8w3yOmilyZGUqGzifJsU-TxPe4Wk44XcdKyc1eflW5LQ

Créer le token --- https://www.google.com/goto?url=CAESXQHEIkXX4O2-O9mycFxH6bLnYMb5CFZwrhqAu11ssXw6wi7-bWP4lIu1uNc6LsTXsrnJ3Lko90wZlHj39PgNzTQiPmKc_v1g83T6rLa_ASpZCkSaPgJxrOhNIAukmw&gsessionid=A8SRBw0edmJ3btSX02wku3GY2aUEWOomGtIqb4EGSa-PUmWF5OByZA

Mets la même chose pour l’image 2. 

`AutoSyncCompte` sauvegarde et restaure automatiquement ton **CSS personnalisé** (`custom.css`) ainsi que les configurations de tes plugins BetterDiscord (`*.config.json`) dès que tu utilises le **même compte Discord** sur plusieurs PC.

## 1. Créer le Gist secret et trouver le `GIST_ID`
1. Connecte-toi à ton compte GitHub puis ouvre [https://github.com](https://github.com).
   - *Astuce :* si tu arrives sur la page publique **Discover**, vérifie que tu es bien connecté (**Sign in** en haut à droite) puis clique sur le bouton **`+`** en haut à droite.
2. Remplis les 3 champs :
   - **Gist description** : `BetterDiscord Sync`
   - **Filename including extension** : `pack.json` (exactement ce nom)
   - **Contenu du fichier** (ligne `1`) : `{}`
3. Clique directement sur le bouton vert **`Create secret gist`** (ne clique pas sur la flèche pour passer en public).
4. Regarde la barre d’adresse de ton navigateur : l’URL ressemble à :
   `https://github.com`
5. Copie **uniquement la suite de 32 lettres et chiffres après le dernier `/`** (sans `/` ni espace) : c’est ton **`GIST_ID`**.

## 2. Créer et copier le token GitHub (`ghp_...`)
1. Ouvre [https://github.com](https://github.com).
2. Clique sur **`Generate new token`** → **`Generate new token (classic)`**.
3. Dans **Note** (*What's this token for?*), tape `BetterDiscordSync`.
4. Dans **Expiration**, choisis la durée voulue (ex. `90 days` ou `No expiration`).
5. Coche **uniquement** la case **`gist`** (*Create gists*), puis clique tout en bas sur **`Generate token`**.
6. Copie tout de suite le code qui commence par **`ghp_`** (il ne s’affiche qu’une seule fois) et garde-le **strictement privé**.

## 3. Installer et configurer `AutoSyncCompte`
1. Télécharge `AutoSyncCompte.plugin.js` (bouton **Raw** puis `Ctrl + S`) et place-le dans `%appdata%\BetterDiscord\plugins`.
   - *Si Windows affiche « Les données de META sont introuvables »* : vérifie que le fichier est enregistré en **UTF-8 sans BOM** et commence directement par `/**` à la ligne 1.
2. Dans Discord, ouvre **Paramètres utilisateur → BetterDiscord → Plugins** et active **`AutoSyncCompte`**.
3. Clique sur l’icône d’**engrenage** du plugin, colle ton **`GIST_ID`** et ton token **`ghp_...`**, puis enregistre.
4. Sur ton deuxième PC, installe les mêmes plugins (et les polices Windows éventuelles), place `AutoSyncCompte.plugin.js`, renseigne les mêmes identifiants sur le **même compte Discord**, puis appuie sur `Ctrl + R`.

## Sécurité
- Ne partage jamais ton token `ghp_...` ni ton fichier `AutoSyncCompte.config.json` (il est déjà exclu automatiquement de la synchro vers le Gist).
- Si ton token fuite par erreur, supprime-le immédiatement sur [https://github.com](https://github.com) puis génère-en un nouveau.
