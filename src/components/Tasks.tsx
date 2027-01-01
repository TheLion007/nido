import { FormEvent, useEffect, useState } from "react";
import { addTask, moveTask, setTaskDone, Task, todayTasks } from "../db/repo";
import { taskIcon } from "../taskIcon";

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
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
    await addTask(value);
    await reload();
  }

  return (
    <section className="tasks" aria-label="Tes tâches du jour">
      {shown.map((t) => (
        <article key={t.id} className={t.done_at ? "task glass done" : "task glass"}>
          <button
            className="check"
            aria-pressed={!!t.done_at}
            aria-label={t.done_at ? `Décocher ${t.title}` : `C’est fait : ${t.title}`}
            onClick={() => setTaskDone(t.id, !t.done_at).then(reload)}
          >
            {t.done_at ? "✓" : ""}
          </button>
          <img className="task-icon" src={taskIcon(t.title)} alt="" />
          <div>
            <h3>{t.title}</h3>
            <p>{t.done_at ? "c’est fait, bravo" : "aujourd’hui"}</p>
            {!t.done_at && (
              <button className="quiet" onClick={() => moveTask(t.id, "anytime").then(reload)}>
                Plus tard
              </button>
            )}
          </div>
        </article>
      ))}
      {tasks.length > 3 && <p className="more glass">D’autres sont rangées dans Tâches.</p>}
      {shown.length < 3 && (
        <form className="add glass" onSubmit={add}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Une petite chose à faire…"
            aria-label="Nouvelle tâche pour aujourd’hui"
            maxLength={80}
          />
          <button className="soft">Ajouter</button>
        </form>
      )}
    </section>
  );
}
