import { tr } from "../lang";
import { FormEvent, useEffect, useState } from "react";
import { addTask, moveTask, removeTask, setTaskDone, Task, todayTasks } from "../db/repo";
import { taskIcon } from "../taskIcon";
import Check from "./Check";

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [stored, setStored] = useState(false);
  const reload = () => todayTasks().then(setTasks);
  useEffect(() => {
    reload();
  }, []);

  const shown = tasks.slice(0, 3);

  async function add(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    setTitle("");
    // Au-delà de trois, la chose est bien gardée mais reste dans Tâches.
    setStored(tasks.length >= 3);
    await addTask(value);
    await reload();
  }

  const act = (action: Promise<void>) => action.then(() => setOpen(null)).then(reload);

  return (
    <section className="tasks" aria-label={tr("Tes tâches du jour")}>
      {shown.map((t) => (
        <article key={t.id} className={t.done_at ? "task glass done" : "task glass"}>
          <Check done={!!t.done_at} title={t.title} onToggle={() => setTaskDone(t.id, !t.done_at).then(reload)} />
          <img className="task-icon" src={taskIcon(t.title)} alt="" />
          <div>
            <h3>{t.title}</h3>
            <p>{t.done_at ? tr("c’est fait, bravo") : tr("aujourd’hui")}</p>
          </div>
          {!t.done_at && (
            <button
              className="dots"
              aria-expanded={open === t.id}
              aria-label={tr("Déplacer ou retirer {x}", { x: t.title })}
              onClick={() => setOpen(open === t.id ? null : t.id)}
            >
              ⋯
            </button>
          )}
          {open === t.id && (
            <div className="choices">
              <button className="soft" onClick={() => act(moveTask(t.id, "week"))}>
                {tr("Cette semaine")}
              </button>
              <button className="soft" onClick={() => act(moveTask(t.id, "anytime"))}>
                {tr("Quand tu veux")}
              </button>
              <button className="quiet" onClick={() => act(removeTask(t.id))}>
                {tr("Retirer")}
              </button>
            </div>
          )}
        </article>
      ))}
      {tasks.length > 3 && (
        <p className="more glass" aria-live="polite">
          {stored ? tr("Ajoutée ! Elle t’attend dans Tâches.") : tr("D’autres sont rangées dans Tâches.")}
        </p>
      )}
      <form className="add glass" onSubmit={add}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tr("Une petite chose à faire…")}
          aria-label={tr("Nouvelle tâche pour aujourd’hui")}
          maxLength={80}
        />
        <button className="plus" aria-label={tr("Ajouter la tâche")} title={tr("Ajouter")}>
          +
        </button>
      </form>
    </section>
  );
}
