import { FormEvent, useEffect, useState } from "react";
import { addDays, propose, weekday } from "../days";
import { addTask, Bucket, listTasks, moveTask, removeTask, setTaskDone, Task } from "../db/repo";
import { taskIcon } from "../taskIcon";

const COLUMNS: { id: Bucket; label: string }[] = [
  { id: "today", label: "Aujourd’hui" },
  { id: "week", label: "Cette semaine" },
  { id: "anytime", label: "Quand tu veux" },
];

function when(t: Task): string {
  if (t.done_at) return "c’est fait, bravo";
  if (t.bucket === "today") return "aujourd’hui";
  if (t.bucket === "anytime") return "quand tu veux";
  const soon = t.planned_day && t.planned_day > addDays(0) && t.planned_day <= addDays(6);
  return soon ? weekday(t.planned_day!) : "cette semaine";
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const reload = () => listTasks().then(setTasks);
  useEffect(() => {
    reload();
  }, []);

  const proposal = propose(tasks);
  const proposalText =
    proposal.bucket === "today" ? "aujourd’hui" : proposal.day ? weekday(proposal.day) : "quand tu veux";

  function ask(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;
    setPending(value);
    setTitle("");
  }

  async function place(bucket: Bucket, day: string | null = null) {
    const value = pending!;
    setPending(null);
    await addTask(value, bucket, day);
    await reload();
  }

  const act = (action: Promise<void>) => action.then(() => setOpen(null)).then(reload);

  return (
    <div className="board">
      <header>
        <h1>Tes tâches</h1>
        <p>Place-les où tu veux, quand tu veux.</p>
      </header>
      <div className="speech glass" aria-live="polite">
        {pending ? (
          <>
            <p>
              Je te propose <strong>{proposalText}</strong> pour « {pending} ». Ça te va ?
            </p>
            <div className="choices">
              <button className="primary" onClick={() => place(proposal.bucket, proposal.day)}>
                Oui, {proposalText}
              </button>
              {COLUMNS.filter((c) => c.id !== proposal.bucket).map((c) => (
                <button key={c.id} className="soft" onClick={() => place(c.id)}>
                  {c.label}
                </button>
              ))}
              <button className="quiet" onClick={() => setPending(null)}>
                Finalement non
              </button>
            </div>
          </>
        ) : (
          <p>Écris une petite chose, je te propose un moment.</p>
        )}
      </div>
      <form className="add glass" onSubmit={ask}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Une petite chose à faire…"
          aria-label="Nouvelle tâche"
          maxLength={80}
        />
        <button className="soft">+ Ajouter une tâche</button>
      </form>
      {COLUMNS.map((column) => (
        <section key={column.id} className={`lane lane-${column.id} glass`} aria-label={column.label}>
          <h3>{column.label}</h3>
          {tasks
            .filter((t) => t.bucket === column.id)
            .map((t) => (
              <article key={t.id} className={t.done_at ? "card done" : "card"}>
                <div className="card-main">
                  <button
                    className="check"
                    aria-pressed={!!t.done_at}
                    aria-label={t.done_at ? `Décocher ${t.title}` : `C’est fait : ${t.title}`}
                    onClick={() => act(setTaskDone(t.id, !t.done_at))}
                  >
                    {t.done_at ? "✓" : ""}
                  </button>
                  <img className="task-icon" src={taskIcon(t.title)} alt="" />
                  <div className="card-text">
                    <h4>{t.title}</h4>
                    <p>{when(t)}</p>
                  </div>
                  <button
                    className="dots"
                    aria-expanded={open === t.id}
                    aria-label={`Déplacer ou retirer ${t.title}`}
                    onClick={() => setOpen(open === t.id ? null : t.id)}
                  >
                    ⋯
                  </button>
                </div>
                {open === t.id && (
                  <div className="choices">
                    {COLUMNS.filter((c) => c.id !== t.bucket).map((c) => (
                      <button key={c.id} className="soft" onClick={() => act(moveTask(t.id, c.id))}>
                        {c.label}
                      </button>
                    ))}
                    <button className="quiet" onClick={() => act(removeTask(t.id))}>
                      Retirer
                    </button>
                  </div>
                )}
              </article>
            ))}
        </section>
      ))}
    </div>
  );
}
