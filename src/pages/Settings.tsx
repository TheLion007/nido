import { chooseLang, lang, LANGS, locale, tr } from "../lang";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";
import { getDb, inTauri } from "../db";
import { Backup, makeBackup, readBackup, restore } from "../db/backup";
import { today } from "../db/repo";
import { UpdateSteps } from "../components/UpdateNotice";
import { canUpdate, lookForUpdate, setAuto, useUpdates, VERSION } from "../updates";

interface Folder {
  path: string;
  usual: boolean;
  has_data: boolean;
}

export default function Settings() {
  const updates = useUpdates();
  const [message, setMessage] = useState("");
  const [folder, setFolder] = useState<Folder | null>(null);
  const [target, setTarget] = useState<Folder | null>(null);
  const [incoming, setIncoming] = useState<Backup | null>(null);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inTauri) invoke<Folder>("data_folder").then(setFolder);
  }, []);

  /** Un geste à la fois, et une phrase claire si ça ne marche pas. */
  async function doing(what: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await what();
    } catch (e) {
      console.error(e);
      setMessage(tr("Ça n’a pas marché : {x}. Tes données n’ont pas bougé.", { x: tr(e instanceof Error ? e.message : String(e)) }));
    } finally {
      setBusy(false);
    }
  }

  const exportData = () =>
    doing(async () => {
      const contents = JSON.stringify(await makeBackup(), null, 1);
      const name = `nido-${today()}.json`;
      if (inTauri) {
        const path = await invoke<string | null>("export_save", { name, contents, title: tr("Enregistrer tes données"), filter: tr("Données Nido") });
        if (path) setMessage(tr("Enregistré : {x}", { x: path }));
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
      link.download = name;
      link.click();
      URL.revokeObjectURL(link.href);
    });

  const chooseFile = () =>
    doing(async () => {
      if (!inTauri) return void file.current?.click();
      const text = await invoke<string | null>("import_open", { title: tr("Reprendre des données"), filter: tr("Données Nido") });
      if (text) setIncoming(readBackup(text));
    });

  const importData = () =>
    doing(async () => {
      const previous = await makeBackup();
      // D'abord une copie de secours, ensuite seulement on remplace.
      if (inTauri) await invoke("backup_write", { contents: JSON.stringify(previous) });
      await restore(incoming!, previous);
      window.location.reload();
    });

  const propose = (next: Folder | null) => {
    if (!next) return;
    if (next.path === folder?.path) return setMessage(tr("Tes données sont déjà rangées là."));
    setTarget(next);
  };

  const move = (keepTheirs: boolean) =>
    doing(async () => {
      const { path, has_data } = target!;
      if (!keepTheirs) {
        const file = has_data
          ? await invoke<string>("data_set_aside", { folder: path })
          : `${path.replace(/[\\/]+$/, "")}\\nido.db`;
        const db = await getDb();
        await db.execute("VACUUM INTO $1", [file]);
      }
      await invoke("data_use", { folder: path });
    });

  return (
    <div className="settings">
      <header>
        <h1>{tr("Paramètres")}</h1>
        <p>{tr("Rien ne presse, tout reste chez toi.")}</p>
      </header>
      {message && <p className="glass note" role="status">{message}</p>}

      <section className="glass card">
        <h2>{tr("Langue")}</h2>
        <div className="row" role="group" aria-label={tr("Langue")}>
          {LANGS.map((l) => (
            <button key={l.id} lang={l.id} className={l.id === lang ? "primary" : "soft"} aria-pressed={l.id === lang} onClick={() => chooseLang(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
      </section>

      {canUpdate && (
        <section className="glass card">
          <h2>{tr("Mises à jour")}</h2>
          <p>{tr("Tu as Nido {x}.", { x: VERSION })}</p>
          <label className="switch">
            <input type="checkbox" checked={updates.auto} onChange={(e) => setAuto(e.target.checked)} />
            <span>{tr("Me prévenir toute seule")}</span>
          </label>
          {updates.status === "uptodate" && <p role="status">{tr("Tu as la dernière version. Rien à faire.")}</p>}
          <UpdateSteps state={updates} />
          {!["available", "downloading", "ready", "installing"].includes(updates.status) && (
            <div className="row">
              <button className="soft" disabled={updates.status === "checking"} onClick={lookForUpdate}>
                {updates.status === "checking" ? tr("Je regarde…") : tr("Vérifier")}
              </button>
            </div>
          )}
          <small>{tr("Nido demande seulement à GitHub le numéro de la dernière version. Rien de toi n’est envoyé.")}</small>
        </section>
      )}

      <section className="glass card">
        <h2>{tr("Tes données")}</h2>
        <p>{tr("Un fichier à garder au chaud, ou à emporter sur un autre ordinateur.")}</p>
        <div className="row">
          <button className="primary" disabled={busy} onClick={exportData}>{tr("Exporter mes données")}</button>
          <button className="soft" disabled={busy} onClick={chooseFile}>{tr("Importer un fichier")}</button>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              const picked = e.target.files?.[0];
              e.target.value = "";
              if (picked) doing(async () => setIncoming(readBackup(await picked.text())));
            }}
          />
        </div>
        {incoming && (
          <div className="confirm">
            <p>
              {tr("Ce fichier date du {x}. Il remplacera ce qu’il y a dans Nido.", {
                x: new Date(incoming.exported_at).toLocaleDateString(locale, { dateStyle: "long" }),
              })}
              {inTauri && ` ${tr("Une copie de secours est faite juste avant.")}`}
            </p>
            <div className="row">
              <button className="primary" disabled={busy} onClick={importData}>{tr("Remplacer mes données")}</button>
              <button className="quiet" onClick={() => setIncoming(null)}>{tr("Garder comme c’est")}</button>
            </div>
          </div>
        )}
        <small>{tr("Le journal intime reste chiffré dans le fichier : il faut toujours ton code.")}</small>
      </section>

      <section className="glass card">
        <h2>{tr("Où sont rangées tes données")}</h2>
        {folder ? (
          <>
            <p className="path">{folder.path}</p>
            <div className="row">
              <button className="primary" disabled={busy} onClick={() => doing(async () => propose(await invoke("data_pick", { title: tr("Où ranger les données de Nido ?") })))}>
                {tr("Choisir un autre dossier")}
              </button>
              {!folder.usual && (
                <button className="soft" disabled={busy} onClick={() => doing(async () => propose(await invoke("data_usual")))}>
                  {tr("Revenir au dossier habituel")}
                </button>
              )}
            </div>
          </>
        ) : (
          <p>{tr("Le choix du dossier se fait dans l’application installée.")}</p>
        )}
        {target && (
          <div className="confirm">
            <p className="path">{target.path}</p>
            <p>
              {target.has_data
                ? tr("Ce dossier contient déjà des données Nido. Lesquelles veux-tu ?")
                : tr("Tes données y seront copiées, puis Nido redémarrera. L’ancien dossier reste tel quel.")}
            </p>
            <div className="row">
              <button className="primary" disabled={busy} onClick={() => move(false)}>
                {target.has_data ? tr("Garder mes données actuelles") : tr("Copier et redémarrer")}
              </button>
              {target.has_data && (
                <button className="soft" disabled={busy} onClick={() => move(true)}>{tr("Prendre celles du dossier")}</button>
              )}
              <button className="quiet" onClick={() => setTarget(null)}>{tr("Annuler")}</button>
            </div>
          </div>
        )}
        <small>{tr("Les images ajoutées par toi restent dans « Mon dossier d’images ».")}</small>
      </section>
    </div>
  );
}
