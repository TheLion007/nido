import { tr } from "../lang";
import { download, install, remindLater, UpdateState, useUpdates } from "../updates";

export const PROBLEMS: Record<NonNullable<UpdateState["problem"]>, string> = {
  offline: tr("Impossible de vérifier pour l’instant. Nido marche très bien sans internet."),
  not_found: tr("Aucune version publiée pour le moment."),
  interrupted: tr("Le téléchargement s’est interrompu. Tu peux réessayer quand tu veux."),
  corrupt: tr("Le fichier reçu n’est pas le bon. Rien n’a été installé."),
  backup: tr("La copie de secours n’a pas pu être faite. Rien n’a été installé."),
  failed: tr("La mise à jour n’a pas marché. Nido reste comme il était."),
};

/** La barre qui avance, sans chiffre. */
export function UpdateBar({ progress }: { progress: number }) {
  return <progress className="update-bar" value={progress} aria-label={tr("Téléchargement en cours…")} />;
}

/** Les boutons et la phrase du moment, les mêmes dans l'avis et dans les Paramètres. */
export function UpdateSteps({ state }: { state: UpdateState }) {
  const { status, latest, progress, problem } = state;
  return (
    <>
      {status === "available" && <p>{tr("Nido {x} t’attend, quand tu voudras.", { x: latest ?? "" })}</p>}
      {status === "downloading" && (
        <>
          <p>{tr("Téléchargement en cours…")}</p>
          <UpdateBar progress={progress} />
        </>
      )}
      {status === "ready" && <p>{tr("Nido {x} est prêt. Tes données ne bougent pas.", { x: latest ?? "" })}</p>}
      {status === "installing" && <p>{tr("Installation… Nido va se rouvrir tout seul.")}</p>}
      {problem && <p>{PROBLEMS[problem]}</p>}
      {status === "available" && (
        <button className="primary" onClick={download}>{tr("Télécharger")}</button>
      )}
      {status === "ready" && (
        <button className="primary" onClick={install}>{tr("Redémarrer et installer")}</button>
      )}
    </>
  );
}

/** Le petit avis : il n'apparaît que s'il y a quelque chose à faire. */
export default function UpdateNotice() {
  const state = useUpdates();
  const { status, latest, later } = state;
  if (!["available", "downloading", "ready", "installing"].includes(status)) return null;
  if (latest === later && (status === "available" || status === "ready")) return null;
  return (
    <aside className="update-notice glass" role="status" aria-live="polite">
      <h3>{tr("Une nouvelle version")}</h3>
      <UpdateSteps state={state} />
      {(status === "available" || status === "ready") && (
        <button className="quiet" onClick={remindLater}>{tr("Plus tard")}</button>
      )}
    </aside>
  );
}
