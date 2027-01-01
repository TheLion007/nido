# Nido

[English](README.md) · **Français**

*doucement, à ton rythme*

Une appli de vie douce et zen pour Windows, pensée aussi pour les personnes autistes et TDAH.
Un grand jardin 3D en pâte à modeler, et par-dessus, seulement ce dont tu as besoin.

- Aucune heure imposée, aucun minuteur obligatoire.
- Aucun score, aucune série, aucun pourcentage, pas de rouge, rien de culpabilisant.
- Le jardin ne régresse jamais.

Gratuite et sans compte, sans clé d'API. Tes données restent sur ton ordinateur.
Nido marche hors ligne ; seuls le lecteur YouTube et les mises à jour ont besoin d'internet.

## Un accueil à ta façon

Des widgets à montrer ou cacher, à poser où tu veux et à étirer, quatre styles et six couleurs.

| Verre clair | Crème, très lisible |
| --- | --- |
| ![Accueil en verre clair](docs/images/en/home-glass.jpg) | ![Accueil crème](docs/images/en/home-cream.jpg) |

| Pâte à modeler | Soir tranquille |
| --- | --- |
| ![Accueil pâte à modeler](docs/images/en/home-clay.jpg) | ![Accueil du soir](docs/images/en/home-night.jpg) |

*(Captures avec l'appli en anglais.)*

## En images

| Le jardin | Acheter avec des graines |
| --- | --- |
| ![Le jardin](docs/images/jardin.jpg) | ![L'aperçu avant l'achat](docs/images/apercu.jpg) |

| Les tâches | Les paramètres |
| --- | --- |
| ![Les tâches](docs/images/taches.jpg) | ![Les paramètres](docs/images/parametres.jpg) |

Cinq décors : été, printemps, automne, hiver et japonais.

![Les cinq décors](docs/images/decors.jpg)

## Les pages

- **Aujourd'hui** : trois tâches, un verre d'eau, ton humeur (jamais obligatoire), la respiration
  et un chronomètre de projet facultatif.
  Tu choisis les widgets affichés (« Mes widgets »), tu les poses où tu veux, tu les étires en largeur et en hauteur,
  et tu prends le style et la couleur qui te vont. Les cartes de la page Tâches se déplacent aussi.
- **Tâches** : Aujourd'hui, Cette semaine, Quand tu veux, et on glisse une tâche de l'un à l'autre. Nido propose un jour avec des règles
  simples, sans IA.
- **Agenda** : tes rendez-vous.
- **Jardin** : chaque tâche faite donne une graine 🌱, et les graines achètent des objets (on les voit dans le jardin
  avant). Cinq décors, seize objets chacun ; la rose blanche vient tout à la fin. Le jardin bouge
  doucement (papillons, neige, pétales) ; « Animations » coupe tout.
- **Quotidien** : eau, douche, rappel pour demain, ce que tu as fait.
- **Bilan du mois** : temps de travail et de jeu, temps par projet, mois passés.
- **Aide** : elle n'apparaît que les jours où tu choisis « angoissé » ou « pas bien ».
  Respiration, bulles, journal intime et personne de confiance.
- **Jardin zen** : toujours accessible en bas du menu.
- **Paramètres** : les mises à jour, exporter et importer tes données,
  choisir le dossier où elles sont rangées, et la langue :
  français, anglais, espagnol ou allemand.

Nido ne remplace pas une aide. N'hésite pas à contacter une personne de confiance.

## Installer

Télécharge `Nido_0.4.0_x64-setup.exe` sur la page « Releases » de ce dépôt, puis lance-le.
Nido est pour Windows ; la version mobile n'existe pas encore. L'installateur n'est pas signé : Windows peut afficher
« Windows a protégé votre ordinateur » (« Informations complémentaires », puis « Exécuter quand même »).
Nido utilise WebView2, déjà présent sur Windows 11 ; s'il manque, l'installateur le télécharge.

Tes données sont dans `%APPDATA%\app.nido.desktop` (le fichier `nido.db`), ou dans le dossier choisi
dans les Paramètres. Pour les sauvegarder, utilise « Exporter mes données ».

## Mises à jour

Nido regarde s'il y a du nouveau peu après le lancement, puis toutes les 4 heures ; ça se coupe dans les Paramètres.
Il demande seulement à GitHub la dernière version : rien de toi n'est envoyé. Rien n'est téléchargé ni installé
sans un clic, et une copie de tes données est gardée (dossier `sauvegardes`, à côté de tes données) avant
l'installation. Les mises à jour sont signées, et Nido refuse un fichier dont la signature ne correspond pas.
Les versions 0.3.0 et plus anciennes ne se mettent pas à jour seules : installe la 0.4.0 à la main une fois.

Pour publier une version, voir [docs/publier.md](docs/publier.md).

## Serveur et version mobile

Nido ne se synchronise pas encore. [docs/serveur.md](docs/serveur.md) explique comment préparer un serveur
pour la future version mobile, et ce qui restera à écrire.

## Le journal intime

Il est chiffré sur ton ordinateur (AES-GCM, clé tirée de ton code par PBKDF2) et n'est envoyé nulle part.
Le code n'est enregistré nulle part : **si tu l'oublies, tes pages ne peuvent plus être relues.**
Les autres données (tâches, agenda, humeur…) ne sont pas chiffrées.

## Le jardin

Les prix en graines se changent dans `src/garden/catalog.ts` (`PRICES`).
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

## Les langues

Toutes les phrases sont dans `src/lang/texts.txt`, une ligne par phrase : français, anglais, espagnol, allemand.
Pour corriger une traduction, change la ligne. La langue de départ est celle de l'ordinateur, sinon l'anglais.

## Organisation

- `src/pages`, `src/components` : l'interface (React, TypeScript)
- `src/garden` : le jardin
- `src/db` : les données
- `src-tauri` : l'appli Windows (Tauri 2) et le schéma SQLite
- `outils/jardin3d` : la fabrication des images 3D (`scene.py` rend les objets dans leur décor)

Chaque enregistrement a un identifiant unique, une date de modification et une suppression douce,
pour permettre une synchronisation plus tard.
