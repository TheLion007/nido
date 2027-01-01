# Publier une version

## Une seule fois : la clé de signature

Les applis installées n'acceptent une mise à jour que si elle est signée avec **ta** clé.
La clé privée ne va **jamais** dans le dépôt, ni dans un message, ni dans une conversation avec une IA.

1. Ouvre PowerShell dans le dossier du projet et fabrique la clé. Choisis un mot de passe quand on te le demande
   (rien ne s'affiche pendant que tu le tapes, c'est normal) :

   ```powershell
   npm run tauri signer generate -- -w "$HOME\.tauri\nido.key"
   ```

   Deux fichiers sont créés : `nido.key` (**privé**) et `nido.key.pub` (public, sans danger).

2. Mets la clé **publique** dans `src-tauri/tauri.conf.json`, à la place de la valeur de
   `plugins.updater.pubkey`. Pour la copier :

   ```powershell
   Get-Content "$HOME\.tauri\nido.key.pub" | Set-Clipboard
   ```

3. Sur GitHub : dépôt `nido` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
   Crée deux secrets :
   - `TAURI_SIGNING_PRIVATE_KEY` : le contenu de `nido.key`. Copie-le sans l'afficher :

     ```powershell
     Get-Content "$HOME\.tauri\nido.key" -Raw | Set-Clipboard
     ```

   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` : ton mot de passe.

   Vide ensuite le presse-papiers :

   ```powershell
   Set-Clipboard -Value " "
   ```

4. Garde une copie de `nido.key` **et** du mot de passe ailleurs que sur ce PC : une clé USB rangée,
   ou un gestionnaire de mots de passe. Si tu les perds, les applis déjà installées ne pourront plus se mettre
   à jour : il faudra une nouvelle clé et réinstaller à la main. Si quelqu'un les obtient, change de clé.

## À chaque version

1. Mets le nouveau numéro dans `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json` et
   `src-tauri/Cargo.toml`.
2. Écris `docs/release-notes/vX.Y.Z.md` (anglais puis français).
3. Une fois fusionné dans `main`, pose le tag et pousse-le :

   ```powershell
   git tag vX.Y.Z
   ```

   ```powershell
   git push origin vX.Y.Z
   ```

GitHub construit l'installateur, le signe et publie la release avec `latest.json`.
