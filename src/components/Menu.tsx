import { tr } from "../lang";
export type Page = "aujourdhui" | "taches" | "agenda" | "jardin" | "quotidien" | "bilan" | "aide" | "parametres";

export const PAGES: { id: Page; label: string; icon: string | null }[] = [
  { id: "aujourdhui", label: tr("Aujourd’hui"), icon: "/images/menu-aujourdhui.png" },
  { id: "taches", label: tr("Tâches"), icon: "/images/menu-taches.png" },
  { id: "agenda", label: tr("Agenda"), icon: null },
  { id: "jardin", label: tr("Jardin"), icon: "/images/menu-jardin.png" },
  { id: "quotidien", label: tr("Quotidien"), icon: "/images/menu-quotidien.png" },
  { id: "bilan", label: tr("Bilan du mois"), icon: "/images/menu-bilan.png" },
];

export default function Menu(props: {
  page: Page;
  onPage: (p: Page) => void;
  motion: boolean;
  onMotion: (on: boolean) => void;
  help: boolean;
  onZen: () => void;
  seeds: number;
}) {
  // L'Aide n'existe dans le menu que les jours où tu en as besoin.
  const pages = props.help ? [...PAGES, { id: "aide" as const, label: tr("Aide"), icon: null }] : PAGES;
  return (
    <nav className="menu glass" aria-label={tr("Menu principal")}>
      <div className="brand">
        <img src="/images/logo.png" alt="" />
        <span>Nido</span>
        <small>{tr("doucement, à ton rythme")}</small>
      </div>
      {/* Toujours sous les yeux : pas besoin d’aller au jardin pour savoir. */}
      <button className="seed-count" onClick={() => props.onPage("jardin")} title={tr("Aller au jardin")}>
        <span key={props.seeds}>🌱 {props.seeds}</span>
        <small>{tr(props.seeds > 1 ? "{n} graines à planter" : "{n} graine à planter", { n: "" }).trim()}</small>
      </button>
      <ul>
        {pages.map((p) => (
          <li key={p.id}>
            <button
              className={props.page === p.id ? "item active" : "item"}
              aria-current={props.page === p.id ? "page" : undefined}
              onClick={() => props.onPage(p.id)}
            >
              {p.icon ? <img src={p.icon} alt="" /> : <span className="placeholder-icon">{p.id === "aide" ? "🤍" : "🗓️"}</span>}
              <span>{p.label}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="motto">{tr("Petit à petit, ça pousse.")}</p>
      <button className="soft zen-door" onClick={props.onZen}>
        {tr("Accéder à mon jardin zen")}
      </button>
      <button
        className={props.page === "parametres" ? "item settings-door active" : "item settings-door"}
        aria-current={props.page === "parametres" ? "page" : undefined}
        onClick={() => props.onPage("parametres")}
      >
        {tr("⚙️ Paramètres")}
      </button>
      <label className="switch">
        <input type="checkbox" checked={props.motion} onChange={(e) => props.onMotion(e.target.checked)} />
        <span>{tr("Animations")}</span>
      </label>
    </nav>
  );
}
