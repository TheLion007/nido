# Nido

**English** · [Français](README.fr.md)

*gently, at your own pace*

A soft, calm life app for Windows, also designed with autistic and ADHD people in mind.
A big modelling-clay 3D garden, and on top of it, only what you need.

- No imposed times, no required timer.
- No score, no streak, no percentage, no red, nothing that makes you feel guilty.
- The garden never goes backwards.

Free, with no account and no API key. Your data stays on your computer.
Nido works offline; only the YouTube player and updates need the internet.

Available in **English, French, Spanish and German**.

## A home page your way

Show or hide widgets, put them wherever you like, stretch them, and pick one of four styles and six colours.

| Clear glass | Cream, very readable |
| --- | --- |
| ![Home page in clear glass](docs/images/en/home-glass.jpg) | ![Home page in cream](docs/images/en/home-cream.jpg) |

| Modelling clay | Quiet evening |
| --- | --- |
| ![Home page in modelling clay](docs/images/en/home-clay.jpg) | ![Home page in quiet evening](docs/images/en/home-night.jpg) |

![The My widgets panel](docs/images/en/home-widgets.jpg)

## Screenshots

| The garden | Buying with seeds |
| --- | --- |
| ![The garden](docs/images/en/garden.jpg) | ![Preview before buying](docs/images/en/preview.jpg) |

| Tasks | Settings |
| --- | --- |
| ![Tasks](docs/images/en/tasks.jpg) | ![Settings](docs/images/en/settings.jpg) |

Five scenes: summer, spring, autumn, winter and Japanese.

![The five scenes](docs/images/decors.jpg)

## Pages

- **Today**: three tasks, a glass of water, your mood (never required), breathing, and an optional project timer.
- **Tasks**: Today, This week, Whenever you like; drag a task from one to another. Nido suggests a day with
  simple rules, no AI.
- **Calendar**: your appointments.
- **Garden**: every finished task gives a seed 🌱, and seeds buy objects (you see them in the garden first).
  Five scenes, sixteen objects each; the white rose comes at the very end. The garden moves gently
  (butterflies, snow, petals); "Animations" turns it all off.
- **Daily life**: water, shower, a reminder for tomorrow, what you did.
- **Month in review**: work and play time, time per project, past months.
- **Help**: it only appears on days when you pick "anxious" or "not great".
  Breathing, bubbles, a private journal and a trusted person.
- **Zen garden**: always at the bottom of the menu.
- **Settings**: language, updates, export and import your data, choose where it is stored.

Nido does not replace real help. Please reach out to someone you trust.

## Install

Download `Nido_0.4.0_x64-setup.exe` from this repository's "Releases" page and run it.
Nido is for Windows; there is no mobile version yet. The installer is not signed: Windows may show
"Windows protected your PC" ("More info", then "Run anyway").
Nido uses WebView2, already present on Windows 11; if it is missing, the installer downloads it.

Your data is in `%APPDATA%\app.nido.desktop` (the `nido.db` file), or in the folder chosen in Settings.
To back it up, use "Export my data".

## Updates

Nido looks for a new version shortly after it starts, then every 4 hours; you can turn this off in Settings.
It only asks GitHub for the latest version: nothing about you is sent. Nothing is downloaded or installed
without a click, and a copy of your data is saved (in the `sauvegardes` folder, next to your data) before
installing. Updates are signed, and Nido refuses a file whose signature does not match.
Versions 0.3.0 and older do not update themselves: install 0.4.0 by hand once.

To publish a version, see [docs/publier.md](docs/publier.md) (in French).

## Server and mobile version

Nido does not sync yet. [docs/server.md](docs/server.md) explains how to prepare a server for the future
mobile version, and what is still to be written.

## The private journal

It is encrypted on your computer (AES-GCM, key derived from your code with PBKDF2) and never sent anywhere.
The code is stored nowhere: **if you forget it, your pages can no longer be read.**
Other data (tasks, calendar, mood…) is not encrypted.

## The garden

Seed prices are set in `src/garden/catalog.ts` (`PRICES`).
The five scenes ship with the app (`src/assets/decors`). To replace an image or add objects and scenes,
drop images into the folder opened by "My image folder" (Garden page): see `LISTE-IMAGES.md` (in French).

The 3D backgrounds are rendered with Blender 4.4:

```powershell
blender -b --factory-startup -P outils/jardin3d/rendre.py -- fond ete
```

## Development

You need [Node.js](https://nodejs.org), [Rust](https://rustup.rs), the Visual Studio C++ tools and the Windows SDK.

```powershell
npm install
```

```powershell
npm run tauri dev
```

Build the installer (output in `src-tauri/target/release/bundle/nsis`):

```powershell
npm run tauri build
```

For a browser preview without Rust: `npm run dev`, then http://localhost:1420.
That preview's data is separate from the app's.

## Languages

Every sentence is in `src/lang/texts.txt`, one line per sentence: French, English, Spanish, German.
To fix a translation, change the line. The app starts in your computer's language, otherwise in English.

## Layout

- `src/pages`, `src/components`: the interface (React, TypeScript)
- `src/garden`: the garden
- `src/db`: the data
- `src-tauri`: the Windows app (Tauri 2) and the SQLite schema
- `outils/jardin3d`: 3D image production (`scene.py` renders objects inside their scene)

Every record has a unique id, a modification date and a soft delete, so that sync can be added later.

## Licence

[MIT](LICENSE)
