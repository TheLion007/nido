import { locale, tr } from "../lang";
import { useEffect, useState } from "react";
import { MonthTime, monthTimes, today } from "../db/repo";

function duration(ms: number) {
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return ms > 0 ? tr("un petit instant") : tr("rien de noté");
  const h = Math.floor(minutes / 60);
  return h ? `${h} h ${String(minutes % 60).padStart(2, "0")}` : `${minutes} min`;
}

function monthName(month: string) {
  const [year, m] = month.split("-").map(Number);
  const name = new Date(year, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
  return name.charAt(0).toUpperCase() + name.slice(1);
}

// Des mots pour ce qui a été fait, jamais pour ce qui manque, et sans comparer.
const PROUD = [
  tr("Tu as donné du temps à ce qui compte pour toi. Bravo."),
  tr("Chaque moment noté ici est à toi. Bravo."),
  tr("Travailler et jouer, les deux ont leur place. Bravo à toi."),
];

/** Le bilan du mois : ce que tu as vécu, sans note et sans comparaison. */
export default function Report() {
  const current = today().slice(0, 7);
  const [times, setTimes] = useState<MonthTime[] | null>(null);
  const [month, setMonth] = useState(current);

  useEffect(() => {
    monthTimes().then(setTimes);
  }, []);
  if (!times) return null;

  const months = [...new Set([current, ...times.map((t) => t.month)])].sort().reverse();
  const here = times.filter((t) => t.month === month && t.ms > 0).sort((a, b) => a.name.localeCompare(b.name, locale));
  const total = (category: MonthTime["category"]) =>
    here.filter((t) => t.category === category).reduce((sum, t) => sum + t.ms, 0);
  const proud = here.length
    ? PROUD[Number(month.slice(5)) % PROUD.length]
    : tr("Aucun temps noté pour ce mois, et c’est très bien comme ça. Tu as le droit d’aller à ton rythme.");

  return (
    <div className="report">
      <header>
        <h1>{tr("Bilan du mois")}</h1>
        <p>{monthName(month)}</p>
      </header>
      <p className="speech glass">{proud}</p>
      <div className="report-side">
        <section className="panel glass">
          <h3>{tr("Ton temps")}</h3>
          <div className="totals">
            <p className="card">
              {tr("Travail")}<strong>{duration(total("work"))}</strong>
            </p>
            <p className="card">
              {tr("Jeu")}<strong>{duration(total("play"))}</strong>
            </p>
          </div>
        </section>
        {here.length > 0 && (
          <section className="panel glass projects">
            <h3>{tr("Par projet")}</h3>
            <ul>
              {here.map((t) => (
                <li key={t.name} className="card">
                  <span>
                    {t.name} <small>({t.category === "work" ? tr("travail") : tr("jeu")})</small>
                  </span>
                  <strong>{duration(t.ms)}</strong>
                </li>
              ))}
            </ul>
          </section>
        )}
        {months.length > 1 && (
          <section className="panel glass">
            <h3>{tr("Les autres mois")}</h3>
            <div className="months" role="group" aria-label={tr("Choisir un mois")}>
              {months.map((m) => (
                <button key={m} className={m === month ? "primary" : "soft"} aria-pressed={m === month} onClick={() => setMonth(m)}>
                  {monthName(m)}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
