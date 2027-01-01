# Nido

*doucement, à ton rythme*

Une appli de vie douce et zen pour Windows, pensée aussi pour les personnes autistes et TDAH.
Un grand jardin 3D en pâte à modeler, et par-dessus, seulement ce dont tu as besoin.

- Aucune heure imposée, aucun minuteur obligatoire.
- Aucun score, aucune série, aucun pourcentage, pas de rouge, rien de culpabilisant.
- Le jardin ne régresse jamais.

Gratuite et sans compte, sans clé d'API. Tes données restent sur ton ordinateur.
Nido marche hors ligne ; seul le lecteur YouTube a besoin d'internet.

## Les pages

- **Aujourd'hui** : trois tâches, un verre d'eau, ton humeur (jamais obligatoire), la respiration
  et un chronomètre de projet facultatif.
  Tu choisis les widgets affichés (« Mes widgets »), tu les poses où tu veux, tu les étires en largeur et en hauteur,
  et tu prends le style et la couleur qui te vont. Les cartes de la page Tâches se déplacent aussi.
- **Tâches** : Aujourd'hui, Cette semaine, Quand tu veux, et on glisse une tâche de l'un à l'autre. Nido propose un jour avec des règles
  simples, sans IA.
- **Agenda** : tes rendez-vous.
- **Jardin** : un objet à poser toutes les 5 tâches faites, cinq décors.
- **Quotidien** : eau, douche, rappel pour demain, ce que tu as fait.
- **Bilan du mois** : temps de travail et de jeu, temps par projet, mois passés.
- **Aide** : elle n'apparaît que les jours où tu choisis « angoissé » ou « pas bien ».
  Respiration, bulles, journal intime et personne de confiance.
- **Jardin zen** : toujours accessible en bas du menu.

Nido ne remplace pas une aide. N'hésite pas à contacter une personne de confiance.

## Installer

Lance `Nido_0.1.0_x64-setup.exe`. L'installateur n'est pas signé : Windows peut afficher
« Windows a protégé votre ordinateur » (« Informations complémentaires », puis « Exécuter quand même »).
Nido utilise WebView2, déjà présent sur Windows 11 ; s'il manque, l'installateur le télécharge.

Tes données sont dans `%APPDATA%\app.nido.desktop` (le fichier `nido.db`). Pour les sauvegarder,
ferme Nido et copie ce dossier.

## Le journal intime

Il est chiffré sur ton ordinateur (AES-GCM, clé tirée de ton code par PBKDF2) et n'est envoyé nulle part.
Le code n'est enregistré nulle part : **si tu l'oublies, tes pages ne peuvent plus être relues.**
Les autres données (tâches, agenda, humeur…) ne sont pas chiffrées.

## Le jardin

Le nombre de tâches par objet se change dans `src/garden/catalog.ts` (`TASKS_PER_OBJECT`).
Les cinq décors sont livrés avec l'appli (`src/assets/decors`). Pour remplacer une image ou ajouter
des objets et des décors, dépose des images dans le dossier ouvert par « Mon dossier d'images »
(page Jardin) : voir `LISTE-IMAGES.md`.

Les fonds 3D se régénèrent avec Blender 4.4 :

```powershell
blender -b --factory-startup -P outils/jardin3d/rendre.py -- fond ete
```

## Développer

Il faut [Node.js](https://nodejs.org), [Rust](https://rustup.rs), les outils C++ de Visual Studio
et le SDK Windows.

```powershell
npm install
```

```powershell
npm run tauri dev
```

Fabriquer l'installateur (il sort dans `src-tauri/target/release/bundle/nsis`) :

```powershell
npm run tauri build
```

Pour un aperçu dans le navigateur, sans Rust : `npm run dev`, puis http://localhost:1420.
Les données de cet aperçu sont séparées de celles de l'appli.

## Organisation

- `src/pages`, `src/components` : l'interface (React, TypeScript)
- `src/garden` : le jardin
- `src/db` : les données
- `src-tauri` : l'appli Windows (Tauri 2) et le schéma SQLite
- `outils/jardin3d` : la fabrication des images 3D

Chaque enregistrement a un identifiant unique, une date de modification et une suppression douce,
pour permettre une synchronisation plus tard.
