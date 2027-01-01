// Le tag, package.json, tauri.conf.json et Cargo.toml doivent dire la même version.
import { existsSync, readFileSync } from "node:fs";

const tag = process.argv[2] ?? "";
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const versions = {
  "package.json": json("package.json").version,
  "src-tauri/tauri.conf.json": json("src-tauri/tauri.conf.json").version,
  "src-tauri/Cargo.toml": readFileSync("src-tauri/Cargo.toml", "utf8").match(/^version = "([^"]+)"/m)?.[1],
};
const problems = Object.entries(versions)
  .filter(([, version]) => `v${version}` !== tag)
  .map(([file, version]) => `${file} dit ${version}, le tag dit ${tag}`);
if (!existsSync(`docs/release-notes/${tag}.md`)) problems.push(`docs/release-notes/${tag}.md manque`);
if (json("src-tauri/tauri.conf.json").plugins.updater.pubkey.startsWith("CLE_PUBLIQUE"))
  problems.push("la clé publique de mise à jour n'est pas encore dans tauri.conf.json");
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Tout est d'accord : ${tag}`);
