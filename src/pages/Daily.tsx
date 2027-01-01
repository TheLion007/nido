import { tr } from "../lang";
import { FormEvent, useEffect, useState } from "react";
import Water from "../components/Water";
import { addDays } from "../days";
import {
  addReminder,
  addShower,
  lastShower,
  projectsWorkedToday,
  Reminder,
  reminders,
  removeReminder,
  today,
  listTasks,
  waterCount,
} from "../db/repo";

/** Volontairement vague : pas de compte de jours. */
function showerText(at: Date | null): string {
  if (!at) return tr("Quand tu veux.");
  const day = today(at);
  const part = at.getHours() < 12 ? 0 : at.getHours() < 18 ? 1 : 2;
  if (day === today()) return tr(["Ce matin", "Cet après-midi", "Ce soir"][part]);
  if (day === addDays(-1)) return tr(["Hier matin", "Hier après-midi", "Hier soir"][part]);
  return tr("Il y a quelques jours");
}

export default function Daily() {
  const [shower, setShower] = useState<Date | null>(null);
  const [tomorrow, setTomorrow] = useState<Reminder[]>([]);
  const [text, setText] = useState("");
  const [done, setDone] = useState<string[]>([]);

  async function reload() {
    const at = await lastShower();
    const tasks = (await listTasks()).filter((t) => t.done_at);
    const water = await waterCount();
    const projects = await projectsWorkedToday();
    setShower(at);
    setTomorrow(await reminders(addDays(1)));
    setDone([
      ...tasks.map((t) => t.title),
      ...(water > 0 ? [tr("De l’eau")] : []),
      ...(at && today(at) === today() ? [tr("Une douche")] : []),
      ...projects.map((name) => tr("Du temps sur {x}", { x: name })),
    ]);
  }
  useEffect(() => {
    reload();
  }, []);

  async function keep(e: FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    await addReminder(value, addDays(1));
    await reload();
  }

  return (
    <div className="daily">
      <header>
        <h1>{tr("Ton quotidien")}</h1>
        <p>{tr("Les petites choses qui te font du bien.")}</p>
      </header>
      <p className="speech glass">
        {done.length ? tr("Tu as déjà fait de belles choses aujourd’hui.") : tr("Chaque petite chose compte.")}
      </p>
      <Water onDrink={reload} />
      <section className="panel glass shower">
        <h3>{tr("Ta dernière douche")}</h3>
        <img src="/images/douche.png" alt="" />
        <p>{showerText(shower)}</p>
        <button className="soft" onClick={() => addShower().then(reload)}>
          {tr("Je viens de me doucher 💧")}
        </button>
      </section>
      <form className="panel glass" onSubmit={keep}>
        <h3>{tr("Ton rappel pour demain")}</h3>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={tr("Écris ton rappel…")}
          aria-label={tr("Rappel pour demain")}
          maxLength={120}
        />
        <button className="primary">{tr("Garder ce rappel")}</button>
        <ul>
          {tomorrow.map((r) => (
            <li key={r.id}>
              <span>{r.text}</span>
              <button type="button" className="quiet" onClick={() => removeReminder(r.id).then(reload)}>
                {tr("Retirer")}
              </button>
            </li>
          ))}
        </ul>
      </form>
      <section className="panel glass">
        <h3>{tr("Ce que tu as fait aujourd’hui")}</h3>
        {done.length === 0 && <p>{tr("Ça viendra, à ton rythme.")}</p>}
        <ul>
          {done.map((label, i) => (
            <li key={i}>
              <span className="tick">✓</span>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
