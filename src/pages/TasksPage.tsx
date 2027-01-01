import { tr } from "../lang";
import { FormEvent, PointerEvent, useEffect, useState } from "react";
import { addDays, propose, weekday } from "../days";
import { addTask, Bucket, listTasks, moveTask, removeTask, setTaskDone, Task } from "../db/repo";
import { taskIcon } from "../taskIcon";
import Check from "../components/Check";
import Movable from "../components/Movable";
import { boardDefaults } from "../prefs";
import { useLayout } from "../useLayout";

const COLUMNS: { id: Bucket; label: string }[] = [
  { id: "today", label: tr("Aujourd’hui") },
  { id: "week", label: tr("Cette semaine") },
  { id: "anytime", label: tr("Quand tu veux") },
];

function when(t: Task): string {
  if (t.done_at) return tr("c’est fait, bravo");
  if (t.bucket === "today") return tr("aujourd’hui");
  if (t.bucket === "anytime") return tr("quand tu veux");
  const soon = t.planned_day && t.planned_day > addDays(0) && t.planned_day <= addDays(6);
  return soon ? weekday(t.planned_day!) : tr("cette semaine");
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  // La colonne où l'on est en train d'écrire, ouverte par son bouton +.
  const [adding, setAdding] = useState<Bucket | null>(null);
  const [quick, setQuick] = useState("");
  const reload = () => listTasks().then(setTasks);
  useEffect(() => {
    reload();
  }, []);

  const { layout, change, reset } = useLayout("tasks_widgets", boardDefaults);
  const proposal = propose(tasks);
  const proposalText =
    proposal.bucket === "today" ? tr("aujourd’hui") : proposal.day ? weekday(proposal.day) : tr("quand tu veux");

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

  async function addHere(e: FormEvent, bucket: Bucket) {
    e.preventDefault();
    const value = quick.trim();
    if (!value) return;
    setQuick("");
    setAdding(null);
    await addTask(value, bucket);
    await reload();
  }

  const [drag, setDrag] = useState<{ task: Task; x: number; y: number; over: string | null } | null>(null);

  // On attrape une carte (hors boutons) et on la lâche dans une autre colonne.
  function grab(e: PointerEvent, task: Task) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    const from = { x: e.clientX, y: e.clientY };
    let moving = false;
    const laneAt = (x: number, y: number) =>
      document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-lane]")?.dataset.lane ?? null;
    const move = (m: globalThis.PointerEvent) => {
      moving ||= Math.hypot(m.clientX - from.x, m.clientY - from.y) > 5;
      if (moving) setDrag({ task, x: m.clientX, y: m.clientY, over: laneAt(m.clientX, m.clientY) });
    };
    const end = (m: globalThis.PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      setDrag(null);
      const to = m.type === "pointerup" && moving ? laneAt(m.clientX, m.clientY) : null;
      if (to && to !== task.bucket) moveTask(task.id, to as Bucket).then(reload);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  const act = (action: Promise<void>) => action.then(() => setOpen(null)).then(reload);

  if (!layout) return null;
  const movable = (id: string, label: string) => ({
    id,
    label,
    place: layout.places[id],
    size: layout.sizes[id],
    onChange: change(id),
  });

  return (
    <div className="board">
      <header>
        <h1>{tr("Tes tâches")}</h1>
        <p>{tr("Place-les où tu veux, quand tu veux.")}</p>
        <button className="soft" onClick={reset}>
          {tr("Remettre à leur place")}
        </button>
      </header>
      <Movable {...movable("note", tr("La proposition"))}>
      <div className="speech glass" aria-live="polite">
        {pending ? (
          <>
            <p>{tr("Je te propose {moment} pour « {x} ». Ça te va ?", { moment: proposalText, x: pending })}</p>
            <div className="choices">
              <button className="primary" onClick={() => place(proposal.bucket, proposal.day)}>
                {tr("Oui, {x}", { x: proposalText })}
              </button>
              {COLUMNS.filter((c) => c.id !== proposal.bucket).map((c) => (
                <button key={c.id} className="soft" onClick={() => place(c.id)}>
                  {c.label}
                </button>
              ))}
              <button className="quiet" onClick={() => setPending(null)}>
                {tr("Finalement non")}
              </button>
            </div>
          </>
        ) : (
          <p>{tr("Écris une petite chose, je te propose un moment.")}</p>
        )}
      </div>
      </Movable>
      <Movable {...movable("add", tr("Ajouter une tâche"))} corner={{ up: true }}>
      <form className="add glass" onSubmit={ask}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tr("Une petite chose à faire…")}
          aria-label={tr("Nouvelle tâche")}
          maxLength={80}
        />
        <button className="soft">{tr("+ Ajouter une tâche")}</button>
      </form>
      </Movable>
      {COLUMNS.map((column) => (
        <Movable key={column.id} {...movable(`lane-${column.id}`, column.label)} corner={{ left: column.id === "anytime" }}>
        <section
          data-lane={column.id}
          className={`lane lane-${column.id} glass${drag?.over === column.id ? " over" : ""}`}
          aria-label={column.label}
        >
          <div className="row between">
            <h3>{column.label}</h3>
            <button
              className="plus"
              aria-expanded={adding === column.id}
              aria-label={tr("Ajouter une tâche : {x}", { x: column.label })}
              onClick={() => {
                setQuick("");
                setAdding(adding === column.id ? null : column.id);
              }}
            >
              +
            </button>
          </div>
          {adding === column.id && (
            <form className="quick" onSubmit={(e) => addHere(e, column.id)}>
              <input
                value={quick}
                onChange={(e) => setQuick(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setAdding(null)}
                placeholder={tr("Écris, puis Entrée")}
                aria-label={tr("Nouvelle tâche : {x}", { x: column.label })}
                maxLength={80}
                autoFocus
              />
            </form>
          )}
          {tasks
            .filter((t) => t.bucket === column.id)
            .map((t) => (
              <article
                key={t.id}
                data-drag
                className={`card${t.done_at ? " done" : ""}${drag?.task.id === t.id ? " lifted" : ""}`}
                onPointerDown={(e) => grab(e, t)}
              >
                <div className="card-main">
                  <Check done={!!t.done_at} title={t.title} onToggle={() => act(setTaskDone(t.id, !t.done_at))} />
                  <img className="task-icon" src={taskIcon(t.title)} alt="" />
                  <div className="card-text">
                    <h4>{t.title}</h4>
                    <p>{when(t)}</p>
                  </div>
                  <button
                    className="dots"
                    aria-expanded={open === t.id}
                    aria-label={tr("Déplacer ou retirer {x}", { x: t.title })}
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
                      {tr("Retirer")}
                    </button>
                  </div>
                )}
              </article>
            ))}
        </section>
        </Movable>
      ))}
      {drag && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }}>
          {drag.task.title}
        </div>
      )}
    </div>
  );
}
