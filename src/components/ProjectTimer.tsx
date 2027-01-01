import { tr } from "../lang";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  getSetting,
  Project,
  projects,
  saveProject,
  Session,
  setSetting,
  startSession,
  stopSessions,
  todaySessions,
  touchSession,
} from "../db/repo";

function clock(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function ProjectTimer({ onYouTube }: { onYouTube: () => void }) {
  const [list, setList] = useState<Project[]>([]);
  const [current, setCurrent] = useState<Project | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Project["category"]>("work");
  const [, setTick] = useState(0);

  const reload = useCallback(async () => {
    const all = await projects();
    const id = await getSetting("current_project");
    const found = all.find((p) => p.id === id) ?? null;
    setList(all);
    setCurrent(found);
    setSessions(found ? await todaySessions(found.id) : []);
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);

  const running = sessions.some((s) => !s.ended_at);
  useEffect(() => {
    if (!running) return;
    let n = 0;
    const id = setInterval(() => {
      setTick((t) => t + 1);
      if (++n % 20 === 0) touchSession();
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const total = sessions.reduce(
    (sum, s) => sum + (s.ended_at ? Date.parse(s.ended_at) : Date.now()) - Date.parse(s.started_at),
    0,
  );

  async function toggle() {
    if (!current) return setEditing(true);
    if (running) await stopSessions();
    else await startSession(current.id);
    await reload();
  }

  // Choisir un projet arrête doucement celui d’avant.
  async function use(projectName: string, projectCategory: Project["category"]) {
    await stopSessions();
    await setSetting("current_project", await saveProject(projectName, projectCategory));
    setName("");
    setEditing(false);
    await reload();
  }

  function create(e: FormEvent) {
    e.preventDefault();
    if (name.trim()) use(name.trim(), category);
  }

  const kind = (c: Project["category"]) => (c === "work" ? tr("💼 Travail") : tr("🎮 Jeu"));

  return (
    <section className="timer glass">
      <h3>{tr("Ton temps de projet")}</h3>
      <button className="chip" onClick={() => setEditing(!editing)} aria-expanded={editing}>
        {current ? `${current.name} · ${current.category === "work" ? tr("travail") : tr("jeu")}` : tr("+ Choisir un projet")}
      </button>
      {editing && (
        <form onSubmit={create}>
          {list.length > 0 && (
            <div className="projects-list">
              {list.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  className={p.id === current?.id ? "primary" : "soft"}
                  onClick={() => use(p.name, p.category)}
                >
                  {p.category === "work" ? "💼" : "🎮"} {p.name}
                </button>
              ))}
            </div>
          )}
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
            placeholder={tr("Nouveau projet ? Son nom")}
            aria-label={tr("Nom du nouveau projet")}
            maxLength={40}
            autoFocus
          />
          <div className="row" role="group" aria-label={tr("C’est plutôt")}>
            {(["work", "play"] as const).map((c) => (
              <button type="button" key={c} className={category === c ? "primary" : "soft"} aria-pressed={category === c} onClick={() => setCategory(c)}>
                {kind(c)}
              </button>
            ))}
          </div>
          <button className="soft wide">{tr("C’est parti")}</button>
        </form>
      )}
      <div className="clock">{clock(total)}</div>
      <div className="row">
        <button className="soft" onClick={toggle}>
          {running ? tr("❚❚ Pause") : tr("▶ Commencer")}
        </button>
        <button className="soft" onClick={onYouTube}>
          {tr("Connecter YouTube")}
        </button>
      </div>
    </section>
  );
}
