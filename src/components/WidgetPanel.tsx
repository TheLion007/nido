import { tr } from "../lang";
import { useState } from "react";
import { currentStyle, currentTint, Layout, saveStyle, saveTint, STYLES, TINTS, WidgetId, WIDGETS } from "../prefs";

/** « Mes widgets » : ce qui s’affiche sur l’accueil, et son style. */
export default function WidgetPanel(props: {
  home: Layout;
  onToggle: (id: WidgetId) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [style, setStyle] = useState(currentStyle);
  const [tint, setTint] = useState(currentTint);

  return (
    <section
      className="widgets-panel glass"
      aria-label={tr("Mes widgets")}
      onKeyDown={(e) => e.key === "Escape" && props.onClose()}
    >
      <h3>{tr("Sur mon accueil")}</h3>
      {WIDGETS.map((w) => (
        <label key={w.id} className="radio">
          <input type="checkbox" checked={!props.home.hidden.includes(w.id)} onChange={() => props.onToggle(w.id)} />
          {w.label}
        </label>
      ))}
      {props.home.hidden.includes("mood") && <p>{tr("Sans l’humeur, la page Aide ne sera pas proposée.")}</p>}
      <h3>{tr("Style")}</h3>
      <div className="styles" role="group" aria-label={tr("Style")}>
        {STYLES.map((s) => (
          <button
            key={s.id}
            className={`swatch swatch-${s.id}`}
            aria-pressed={style === s.id}
            onClick={() => {
              setStyle(s.id);
              saveStyle(s.id);
            }}
          >
            {style === s.id ? "✓ " : ""}
            {s.label}
          </button>
        ))}
      </div>
      <h3>{tr("Couleur")}</h3>
      <div className="tints" role="group" aria-label={tr("Couleur")}>
        {TINTS.map((t) => (
          <button
            key={t.label}
            className="tint"
            style={{ background: t.color }}
            aria-pressed={tint === t.id}
            aria-label={t.label}
            title={t.label}
            onClick={() => {
              setTint(t.id);
              saveTint(t.id);
            }}
          >
            {tint === t.id ? "✓" : ""}
          </button>
        ))}
      </div>
      <p>{tr("Attrape un widget pour le déplacer, tire un bord ou un coin pour changer sa taille.")}</p>
      <div className="row between">
        <button className="quiet" onClick={props.onReset}>
          {tr("Remettre à leur place")}
        </button>
        <button className="primary" autoFocus onClick={props.onClose}>
          {tr("C’est bon")}
        </button>
      </div>
    </section>
  );
}
