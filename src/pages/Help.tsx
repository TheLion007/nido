import { tr } from "../lang";
import { FormEvent, useEffect, useState } from "react";
import Journal from "../components/Journal";
import Notice from "../components/Notice";
import { saveTrustedPerson, Trusted, trustedPerson } from "../db/repo";
import { ZenStep } from "../components/Zen";

export default function Help(props: { onBreathe: () => void; onZen: (from: ZenStep) => void }) {
  const [person, setPerson] = useState<Trusted>({ name: "", contact: "" });
  const [saved, setSaved] = useState<Trusted | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    trustedPerson().then((p) => {
      if (!p) return;
      setPerson(p);
      setSaved(p);
    });
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    const clean = { name: person.name.trim(), contact: person.contact.trim() };
    await saveTrustedPerson(clean);
    setSaved(clean);
    setMessage(tr("C’est noté."));
  }

  return (
    <div className="help">
      <header>
        <h1>{tr("Aide")}</h1>
        <p>{tr("Prends seulement ce qui te fait du bien.")}</p>
      </header>
      <div className="help-side">
        <section className="panel glass">
          <h3>{tr("Pour t’apaiser")}</h3>
          <button className="soft wide" onClick={props.onBreathe}>
            {tr("Respirer avec la bulle")}
          </button>
          <button className="soft wide" onClick={() => props.onZen("play")}>
            {tr("Éclater des bulles")}
          </button>
        </section>
        <form className="panel glass" onSubmit={save}>
          <h3>{tr("Ma personne de confiance")}</h3>
          <input
            aria-label={tr("Son prénom")}
            placeholder={tr("Son prénom")}
            value={person.name}
            onChange={(e) => {
              setPerson({ ...person, name: e.target.value });
              setMessage("");
            }}
          />
          <input
            aria-label={tr("Comment la joindre")}
            placeholder={tr("Comment la joindre (téléphone…)")}
            value={person.contact}
            onChange={(e) => {
              setPerson({ ...person, contact: e.target.value });
              setMessage("");
            }}
          />
          <button className="soft">{tr("Garder")}</button>
          <p aria-live="polite">{message}</p>
        </form>
      </div>
      <Journal />
      <Notice person={saved} />
    </div>
  );
}
