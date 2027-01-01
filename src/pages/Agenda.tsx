import { lang, tr } from "../lang";
import { FormEvent, useEffect, useState } from "react";
import { longDay } from "../days";
import { addAppointment, Appointment, appointments, removeAppointment, today } from "../db/repo";

export default function Agenda() {
  const [list, setList] = useState<Appointment[]>([]);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");
  const [showPast, setShowPast] = useState(false);
  const reload = () => appointments().then(setList);
  useEffect(() => {
    reload();
  }, []);

  const coming = list.filter((a) => a.day >= today());
  const past = list.filter((a) => a.day < today()).reverse();

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !day) return;
    await addAppointment({ title: title.trim(), day, time: time || null, note: note.trim() || null });
    setTitle("");
    setDay("");
    setTime("");
    setNote("");
    await reload();
  }

  const row = (a: Appointment) => (
    <article key={a.id} className="card">
      <div className="card-main">
        <div className="card-text">
          <h4>{a.title}</h4>
          <p>
            {a.time
              ? tr("{day}, à {time}", { day: longDay(a.day), time: lang === "fr" ? a.time.replace(":", " h ") : a.time })
              : longDay(a.day)}
          </p>
          {a.note && <p>{a.note}</p>}
        </div>
        <button className="quiet" onClick={() => removeAppointment(a.id).then(reload)}>
          {tr("Retirer")}
        </button>
      </div>
    </article>
  );

  return (
    <div className="agenda">
      <header>
        <h1>{tr("Ton agenda")}</h1>
        <p>{tr("Tes rendez-vous, bien rangés.")}</p>
      </header>
      <form className="panel glass" onSubmit={add}>
        <h3>{tr("Noter un rendez-vous")}</h3>
        <label>
          {tr("Quoi ?")}
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={tr("Docteur")} maxLength={80} required />
        </label>
        <label>
          {tr("Quel jour ?")}
          <input type="date" value={day} min={today()} onChange={(e) => setDay(e.target.value)} required />
        </label>
        <label>
          {tr("Une heure, si tu veux")}
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <label>
          {tr("Un petit mot, si tu veux")}
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
        </label>
        <button className="primary">{tr("Garder ce rendez-vous")}</button>
      </form>
      <section className="panel glass list" aria-label={tr("Rendez-vous à venir")}>
        <h3>{tr("À venir")}</h3>
        {coming.length === 0 && <p>{tr("Rien de noté. C’est tranquille.")}</p>}
        {coming.map(row)}
        {past.length > 0 && (
          <button className="quiet" onClick={() => setShowPast(!showPast)}>
            {showPast ? tr("Cacher les passés") : tr("Voir les passés")}
          </button>
        )}
        {showPast && past.map(row)}
      </section>
    </div>
  );
}
