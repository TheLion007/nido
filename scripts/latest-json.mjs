// Écrit latest.json, le petit fichier que Nido lit pour savoir s'il y a du nouveau.
// Usage : node scripts/latest-json.mjs <adresse des fichiers de la release> [dossier] [nom de l’installateur]
import { readFileSync, writeFileSync } from "node:fs";

const [base, dir = "src-tauri/target/release/bundle/nsis"] = process.argv.slice(2);
if (!base) throw new Error("Donne l'adresse où l'installateur sera publié.");
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const name = process.argv[4] ?? `Nido_${version}_x64-setup.exe`;
const notes = `docs/release-notes/v${version}.md`;

writeFileSync(
  `${dir}/latest.json`,
  JSON.stringify(
    {
      version,
      notes: readFileSync(notes, "utf8"),
      pub_date: new Date().toISOString(),
      platforms: {
        "windows-x86_64": {
          signature: readFileSync(`${dir}/${name}.sig`, "utf8").trim(),
          url: `${base.replace(/\/$/, "")}/${encodeURIComponent(name)}`,
        },
      },
    },
    null,
    2,
  ),
);
console.log(`${dir}/latest.json : ${version}`);
