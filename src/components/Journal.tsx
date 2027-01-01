import { locale, tr } from "../lang";
import { FormEvent, useEffect, useState } from "react";
import { addEntry, createJournal, entries, Entry, eraseEntry, hasJournal, unlockJournal } from "../db/journal";

const dayOf = (iso: string) =>
  new Date(iso).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Le journal se referme à clé dès qu'on quitte la page : la clé ne vit que le temps de l'affichage. */
export default function Journal() {
  const [exists, setExists] = useState<boolean | null>(null);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [code, setCode] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [text, setText] = useState("");
  const [pages, setPages] = useState<Entry[]>([]);
  const [erasing, setErasing] = useState<string | null>(null);

  useEffect(() => {
    hasJournal().then(setExists);
  }, []);

  async function enter(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!exists && code.length < 4) return setMessage(tr("Choisis au moins 4 caractères."));
    if (!exists && code !== again) return setMessage(tr("Les deux codes sont différents. Tu peux les réécrire."));
    setBusy(true);
    setMessage("");
    try {
      const opened = exists ? await unlockJournal(code) : await createJournal(code);
      if (!opened) return setMessage(tr("Ce n’est pas ce code. Tu peux réessayer, sans te presser."));
      setPages(await entries(opened));
      setKey(opened);
      setExists(true);
      setCode("");
      setAgain("");
    } catch (error) {
      console.error(error);
      setMessage(tr("Le journal n’a pas pu s’ouvrir. Tu peux réessayer."));
    } finally {
      setBusy(false);
    }
  }

  async function keep(e: FormEvent) {
    e.preventDefault();
    if (!key || !text.trim() || busy) return;
    setBusy(true);
    try {
      await addEntry(key, text.trim());
      setText("");
      setPages(await entries(key));
      setMessage(tr("Bravo, tout est à toi, pas de stress."));
    } catch (error) {
      console.error(error);
      setMessage(tr("Ta page n’est pas encore gardée. Ton texte reste là."));
    } finally {
      setBusy(false);
    }
  }

  async function erase(id: string) {
    await eraseEntry(id);
    setErasing(null);
    setPages(await entries(key!));
  }

  function lock() {
    setKey(null);
    setPages([]);
    setText("");
    setMessage("");
  }

  if (exists === null) return null;

  if (!key)
    return (
      <form className="panel glass journal" onSubmit={enter}>
        <h3>{tr("Mon journal intime")}</h3>
        <p>
          {exists
            ? tr("Il est fermé à clé. Écris ton code pour l’ouvrir.")
            : tr("Choisis un code. Il reste sur ton ordinateur. Si tu l’oublies, personne ne pourra relire tes pages, même pas Nido.")}
        </p>
        <input
          className="code"
          type="password"
          autoComplete="off"
          aria-label={tr("Mon code")}
          placeholder={tr("Mon code")}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {!exists && (
          <input
            className="code"
            type="password"
            autoComplete="off"
            aria-label={tr("Le même code, encore une fois")}
            placeholder={tr("Le même code, encore une fois")}
            value={again}
            onChange={(e) => setAgain(e.target.value)}
          />
        )}
        <button className="primary" disabled={busy || !code}>
          {busy ? tr("Un instant…") : exists ? tr("Ouvrir") : tr("Créer mon journal")}
        </button>
        <p aria-live="polite">{message}</p>
      </form>
    );

  return (
    <section className="panel glass journal">
      <div className="row between">
        <h3>{tr("Mon journal intime")}</h3>
        <button className="quiet" onClick={lock}>
          {tr("Fermer à clé")}
        </button>
      </div>
      <form onSubmit={keep}>
        <textarea
          rows={5}
          spellCheck={false}
          aria-label={tr("Ma page du jour")}
          placeholder={tr("Écris ce que tu veux, ou rien du tout.")}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setMessage("");
          }}
        />
        <button className="primary" disabled={busy || !text.trim()}>
          {tr("Garder cette page")}
        </button>
      </form>
      <p aria-live="polite">
        <strong>{message}</strong>
      </p>
      <ul>
        {pages.map((p) => (
          <li key={p.id} className="card leaf">
            <div className="row between">
              <small>{dayOf(p.created_at)}</small>
              {erasing === p.id ? (
                <span className="row">
                  <button className="soft" onClick={() => erase(p.id)}>
                    {tr("Effacer pour de bon")}
                  </button>
                  <button className="quiet" onClick={() => setErasing(null)}>
                    {tr("Garder")}
                  </button>
                </span>
              ) : (
                <button className="quiet" onClick={() => setErasing(p.id)}>
                  {tr("Effacer")}
                </button>
              )}
            </div>
            <p>{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
