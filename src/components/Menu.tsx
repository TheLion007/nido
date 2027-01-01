export type Page = "aujourdhui" | "taches" | "agenda" | "jardin" | "quotidien" | "bilan" | "aide" | "parametres";

export const PAGES: { id: Page; label: string; icon: string | null }[] = [
  { id: "aujourdhui", label: "Aujourd’hui", icon: "/images/menu-aujourdhui.png" },
  { id: "taches", label: "Tâches", icon: "/images/menu-taches.png" },
  { id: "agenda", label: "Agenda", icon: null },
  { id: "jardin", label: "Jardin", icon: "/images/menu-jardin.png" },
  { id: "quotidien", label: "Quotidien", icon: "/images/menu-quotidien.png" },
  { id: "bilan", label: "Bilan du mois", icon: "/images/menu-bilan.png" },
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
  const pages = props.help ? [...PAGES, { id: "aide" as const, label: "Aide", icon: null }] : PAGES;
  return (
    <nav className="menu glass" aria-label="Menu principal">
      <div className="brand">
        <img src="/images/logo.png" alt="" />
        <span>Nido</span>
        <small>doucement, à ton rythme</small>
      </div>
      {/* Toujours sous les yeux : pas besoin d’aller au jardin pour savoir. */}
      <button className="seed-count" onClick={() => props.onPage("jardin")} title="Aller au jardin">
        <span key={props.seeds}>🌱 {props.seeds}</span>
        <small>{props.seeds > 1 ? "graines" : "graine"} à planter</small>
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
      <p className="motto">Petit à petit, ça pousse.</p>
      <button className="soft zen-door" onClick={props.onZen}>
        Accéder à mon jardin zen
      </button>
      <button
        className={props.page === "parametres" ? "item settings-door active" : "item settings-door"}
        aria-current={props.page === "parametres" ? "page" : undefined}
        onClick={() => props.onPage("parametres")}
      >
        ⚙️ Paramètres
      </button>
      <label className="switch">
        <input type="checkbox" checked={props.motion} onChange={(e) => props.onMotion(e.target.checked)} />
        <span>Animations</span>
      </label>
    </nav>
  );
}
