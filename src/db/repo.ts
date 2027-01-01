import { getDb } from "./index";

export type Bucket = "today" | "week" | "anytime";
export interface Appointment {
  id: string;
  title: string;
  day: string;
  time: string | null;
  note: string | null;
}
export interface Reminder {
  id: string;
  text: string;
}
export interface Task {
  id: string;
  title: string;
  bucket: Bucket;
  planned_day: string | null;
  done_at: string | null;
}
export type Mood = "angoisse" | "pasbien" | "moyen" | "bien" | "tresbien";
export interface Project {
  id: string;
  name: string;
  category: "work" | "play";
}
export interface Session {
  id: string;
  project_id: string;
  started_at: string;
  ended_at: string | null;
  last_seen_at: string;
}

const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();

/** Jour local au format AAAA-MM-JJ. */
export function today(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Toutes les tâches à montrer : ce qui a été fait un autre jour quitte doucement la liste. */
export async function listTasks(): Promise<Task[]> {
  const db = await getDb();
  const rows = await db.select<Task>(
    "SELECT id, title, bucket, planned_day, done_at FROM task WHERE deleted_at IS NULL ORDER BY created_at",
  );
  const day = today();
  return rows
    .filter((t) => !t.done_at || today(new Date(t.done_at)) === day)
    .map((t) => (t.bucket === "week" && t.planned_day === day ? { ...t, bucket: "today" as const } : t));
}

export async function todayTasks(): Promise<Task[]> {
  return (await listTasks()).filter((t) => t.bucket === "today");
}

export async function addTask(title: string, bucket: Bucket = "today", plannedDay: string | null = null) {
  const db = await getDb();
  const at = now();
  await db.execute(
    "INSERT INTO task (id, title, bucket, planned_day, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $5)",
    [uid(), title, bucket, plannedDay, at],
  );
}

export async function setTaskDone(id: string, done: boolean) {
  const db = await getDb();
  await db.execute("UPDATE task SET done_at = $1, updated_at = $2 WHERE id = $3", [done ? now() : null, now(), id]);
  if (done) {
    // Une tâche donne sa graine une seule fois, même si on la décoche puis la recoche.
    const had = await db.select("SELECT id FROM garden_credit WHERE id = $1", [id]);
    await db.execute("INSERT OR IGNORE INTO garden_credit (id, created_at, updated_at) VALUES ($1, $2, $2)", [id, now()]);
    if (!had.length) window.dispatchEvent(new Event("nido:graine"));
  }
}

export async function moveTask(id: string, bucket: Bucket) {
  const db = await getDb();
  await db.execute("UPDATE task SET bucket = $1, planned_day = NULL, updated_at = $2 WHERE id = $3", [bucket, now(), id]);
}

export async function removeTask(id: string) {
  await softDelete("task", id);
}

async function softDelete(table: "task" | "appointment" | "reminder", id: string) {
  const db = await getDb();
  await db.execute(`UPDATE ${table} SET deleted_at = $1, updated_at = $1 WHERE id = $2`, [now(), id]);
}

export async function appointments(): Promise<Appointment[]> {
  const db = await getDb();
  return db.select<Appointment>(
    "SELECT id, title, day, time, note FROM appointment WHERE deleted_at IS NULL ORDER BY day, COALESCE(time, ''), created_at",
  );
}

export async function addAppointment(a: Omit<Appointment, "id">) {
  const db = await getDb();
  const at = now();
  await db.execute(
    "INSERT INTO appointment (id, title, day, time, note, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $6)",
    [uid(), a.title, a.day, a.time, a.note, at],
  );
}

export const removeAppointment = (id: string) => softDelete("appointment", id);

export async function lastShower(): Promise<Date | null> {
  const db = await getDb();
  const rows = await db.select<{ created_at: string }>(
    "SELECT created_at FROM shower WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 1",
  );
  return rows[0] ? new Date(rows[0].created_at) : null;
}

export async function addShower() {
  const db = await getDb();
  const at = now();
  await db.execute("INSERT INTO shower (id, day, created_at, updated_at) VALUES ($1, $2, $3, $3)", [uid(), today(), at]);
}

export async function reminders(day: string): Promise<Reminder[]> {
  const db = await getDb();
  return db.select<Reminder>(
    "SELECT id, text FROM reminder WHERE day = $1 AND deleted_at IS NULL ORDER BY created_at",
    [day],
  );
}

export async function addReminder(text: string, day: string) {
  const db = await getDb();
  const at = now();
  await db.execute("INSERT INTO reminder (id, day, text, created_at, updated_at) VALUES ($1, $2, $3, $4, $4)", [
    uid(),
    day,
    text,
    at,
  ]);
}

export const removeReminder = (id: string) => softDelete("reminder", id);

/** Noms des projets sur lesquels tu as passé un moment aujourd’hui. */
export async function projectsWorkedToday(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.select<{ name: string }>(
    "SELECT DISTINCT p.name AS name FROM time_session s JOIN project p ON p.id = s.project_id " +
      "WHERE s.day = $1 AND s.deleted_at IS NULL",
    [today()],
  );
  return rows.map((r) => r.name);
}

export async function waterCount(): Promise<number> {
  const db = await getDb();
  const [row] = await db.select<{ n: number }>(
    "SELECT COUNT(*) AS n FROM water WHERE day = $1 AND deleted_at IS NULL",
    [today()],
  );
  return row.n;
}

export async function addWater() {
  const db = await getDb();
  const at = now();
  await db.execute("INSERT INTO water (id, day, created_at, updated_at) VALUES ($1, $2, $3, $3)", [uid(), today(), at]);
}

export async function todayMood(): Promise<Mood | null> {
  const db = await getDb();
  const rows = await db.select<{ value: Mood }>(
    "SELECT value FROM mood WHERE day = $1 AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1",
    [today()],
  );
  return rows[0]?.value ?? null;
}

export async function setMood(value: Mood | null) {
  const db = await getDb();
  const at = now();
  if (value === null) {
    await db.execute("UPDATE mood SET deleted_at = $1, updated_at = $1 WHERE day = $2 AND deleted_at IS NULL", [
      at,
      today(),
    ]);
    return;
  }
  await db.execute("INSERT INTO mood (id, day, value, created_at, updated_at) VALUES ($1, $2, $3, $4, $4)", [
    uid(),
    today(),
    value,
    at,
  ]);
}

export async function getSetting(id: string): Promise<string | null> {
  const db = await getDb();
  const rows = await db.select<{ value: string }>("SELECT value FROM setting WHERE id = $1 AND deleted_at IS NULL", [id]);
  return rows[0]?.value ?? null;
}

export async function setSetting(id: string, value: string) {
  const db = await getDb();
  await db.execute(
    "INSERT INTO setting (id, value, created_at, updated_at) VALUES ($1, $2, $3, $3) " +
      "ON CONFLICT(id) DO UPDATE SET value = $2, updated_at = $3, deleted_at = NULL",
    [id, value, now()],
  );
}

export async function projects(): Promise<Project[]> {
  const db = await getDb();
  return db.select<Project>("SELECT id, name, category FROM project WHERE deleted_at IS NULL ORDER BY created_at");
}

/** Retrouve le projet du même nom, sinon le crée. */
export async function saveProject(name: string, category: Project["category"]): Promise<string> {
  const db = await getDb();
  const existing = (await projects()).find((p) => p.name.toLowerCase() === name.toLowerCase());
  const at = now();
  if (existing) {
    await db.execute("UPDATE project SET category = $1, updated_at = $2 WHERE id = $3", [category, at, existing.id]);
    return existing.id;
  }
  const id = uid();
  await db.execute("INSERT INTO project (id, name, category, created_at, updated_at) VALUES ($1, $2, $3, $4, $4)", [
    id,
    name,
    category,
    at,
  ]);
  return id;
}

export async function todaySessions(projectId: string): Promise<Session[]> {
  const db = await getDb();
  return db.select<Session>(
    "SELECT id, project_id, started_at, ended_at, last_seen_at FROM time_session " +
      "WHERE project_id = $1 AND day = $2 AND deleted_at IS NULL",
    [projectId, today()],
  );
}

export async function startSession(projectId: string) {
  const db = await getDb();
  const at = now();
  await db.execute(
    "INSERT INTO time_session (id, project_id, day, started_at, last_seen_at, created_at, updated_at) " +
      "VALUES ($1, $2, $3, $4, $4, $4, $4)",
    [uid(), projectId, today(), at],
  );
}

export async function stopSessions() {
  const db = await getDb();
  await db.execute("UPDATE time_session SET ended_at = $1, last_seen_at = $1, updated_at = $1 WHERE ended_at IS NULL", [
    now(),
  ]);
}

export async function touchSession() {
  const db = await getDb();
  await db.execute("UPDATE time_session SET last_seen_at = $1, updated_at = $1 WHERE ended_at IS NULL", [now()]);
}

/** Au démarrage : un chrono resté ouvert s'arrête au dernier moment où Nido tournait. */
export async function closeForgottenSessions() {
  const db = await getDb();
  await db.execute("UPDATE time_session SET ended_at = last_seen_at, updated_at = $1 WHERE ended_at IS NULL", [now()]);
}

export interface Placed {
  decor: string;
  object: string;
  slot: number;
  /** En graines. */
  price: number;
}

export async function placedItems(): Promise<Placed[]> {
  const db = await getDb();
  return db.select<Placed>("SELECT decor, object, slot, price FROM garden_item WHERE deleted_at IS NULL ORDER BY created_at");
}

export async function placeItem({ decor, object, slot, price }: Placed) {
  const db = await getDb();
  const at = now();
  await db.execute(
    "INSERT OR IGNORE INTO garden_item (id, decor, object, slot, price, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $6)",
    [uid(), decor, object, slot, price, at],
  );
}

export async function doneForGarden(): Promise<number> {
  const db = await getDb();
  const [row] = await db.select<{ n: number }>("SELECT COUNT(*) AS n FROM garden_credit WHERE deleted_at IS NULL");
  return row.n;
}

/** Ce que tu as noté en sortant du jardin zen, de 1 à 10. */
export async function addFeeling(value: number) {
  const db = await getDb();
  const at = now();
  await db.execute("INSERT INTO feeling (id, day, value, created_at, updated_at) VALUES ($1, $2, $3, $4, $4)", [
    uid(),
    today(),
    value,
    at,
  ]);
}

export interface Trusted {
  name: string;
  contact: string;
}

export async function trustedPerson(): Promise<Trusted | null> {
  const saved = await getSetting("trusted");
  const person = saved ? (JSON.parse(saved) as Trusted) : null;
  return person?.name ? person : null;
}

export const saveTrustedPerson = (person: Trusted) => setSetting("trusted", JSON.stringify(person));

export interface MonthTime {
  /** AAAA-MM */
  month: string;
  name: string;
  category: Project["category"];
  ms: number;
}

/** Le temps passé, mois par mois et projet par projet. */
export async function monthTimes(): Promise<MonthTime[]> {
  const db = await getDb();
  const rows = await db.select<{
    month: string;
    id: string;
    name: string;
    category: Project["category"];
    started_at: string;
    ended_at: string | null;
  }>(
    "SELECT substr(s.day, 1, 7) AS month, p.id AS id, p.name AS name, p.category AS category, s.started_at, s.ended_at " +
      "FROM time_session s JOIN project p ON p.id = s.project_id WHERE s.deleted_at IS NULL ORDER BY s.started_at",
  );
  const totals = new Map<string, MonthTime>();
  for (const r of rows) {
    const key = `${r.month} ${r.id}`;
    const total = totals.get(key) ?? { month: r.month, name: r.name, category: r.category, ms: 0 };
    total.ms += Math.max(0, (r.ended_at ? Date.parse(r.ended_at) : Date.now()) - Date.parse(r.started_at));
    totals.set(key, total);
  }
  return [...totals.values()];
}
