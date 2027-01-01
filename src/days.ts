import { lang, locale, tr } from "./lang";
import { Task, today } from "./db/repo";

export function addDays(n: number, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + n);
  return today(d);
}

function parse(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const weekday = (day: string) => parse(day).toLocaleDateString(locale, { weekday: "long" });

export function longDay(day: string): string {
  if (day === today()) return tr("aujourd’hui");
  if (day === addDays(1)) return tr("demain");
  const text = parse(day).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  return lang === "fr" ? text.replace(/ 1 /, " 1er ") : text;
}

export interface Proposal {
  bucket: Task["bucket"];
  day: string | null;
}

/**
 * Règles simples, sans IA :
 * moins de 3 choses aujourd’hui → aujourd’hui ;
 * sinon le jour le plus léger des 6 prochains ;
 * si tous ont déjà 2 choses → quand tu veux.
 */
export function propose(tasks: Task[]): Proposal {
  const open = tasks.filter((t) => !t.done_at);
  if (tasks.filter((t) => t.bucket === "today").length < 3) return { bucket: "today", day: null };
  const days = [1, 2, 3, 4, 5, 6].map((n) => {
    const day = addDays(n);
    return { day, load: open.filter((t) => t.bucket === "week" && t.planned_day === day).length };
  });
  const lightest = days.reduce((a, b) => (b.load < a.load ? b : a));
  return lightest.load < 2 ? { bucket: "week", day: lightest.day } : { bucket: "anytime", day: null };
}
