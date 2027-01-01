import { useEffect, useState } from "react";
import { decorLabel, freeSlot, GardenObject, ROSE, TASKS_PER_OBJECT } from "../garden/catalog";
import { openGardenFolder } from "../garden/images";
import { useGardenImage } from "../garden/Sprite";
import { Garden } from "../garden/useGarden";
import { inTauri } from "../db";

function Card(props: {
  object: GardenObject & { file: string | null };
  state: "placed" | "ready" | "later";
  onPlace: () => void;
}) {
  const url = useGardenImage(props.object.file);
  return (
    <button className={`object ${props.state}`} disabled={props.state !== "ready"} onClick={props.onPlace}>
      <span className="thumb">{url ? <img src={url} alt="" /> : "🌱"}</span>
      <strong>{props.object.label}</strong>
      <small>{props.state === "placed" ? "dans ton jardin" : props.state === "ready" ? "Poser" : "bientôt"}</small>
    </button>
  );
}

export default function GardenPage({ garden }: { garden: Garden }) {
  const { decor, decors, placed, credits, refresh, place, choose } = garden;
  const [dreaming] = useState(() => Math.random() < 0.35);
  useEffect(() => {
    refresh();
  }, [refresh]);

  const here = new Set(placed.filter((p) => p.decor === decor.id).map((p) => p.object));
  const empty = decor.objects.length === 0;
  const full = !empty && decor.objects.every((o) => here.has(o.id) || freeSlot(decor, o.id, placed) === null);
  const roseWaiting = decor.objects.some((o) => o.id === ROSE) && !here.has(ROSE);

  const worm = !roseWaiting
    ? null
    : credits > 0
      ? "Psst… une rose blanche te ferait plaisir ?"
      : dreaming
        ? "Un jour, on pourrait planter une rose blanche, toi et moi."
        : null;

  const message = empty
    ? "Ce décor attend ses objets : dépose des images dans son dossier « objets »."
    : full
    ? decors.length > 1
      ? "Ce décor est complet. Garde-le comme ça, ou passe à un autre."
      : "Ce décor est complet. Il reste comme tu l’as fait."
    : credits > 0
      ? "Tu peux poser un nouvel objet. Choisis celui qui te plaît."
      : `Un nouvel objet toutes les ${TASKS_PER_OBJECT} tâches faites, à ton rythme.`;

  return (
    <div className="garden-page">
      <header>
        <h1>Ton jardin</h1>
        <p>Il pousse avec toi, et il ne recule jamais.</p>
      </header>
      {worm && <p className="worm glass">{worm}</p>}
      <section className="catalogue glass" aria-label="Catalogue">
        <div className="row between">
          <p aria-live="polite">{message}</p>
          {decors.length > 1 && (
            <div className="row decors" role="group" aria-label="Décors">
              {decors.map((d) => (
                <button
                  key={d.id}
                  className={d.id === decor.id ? "primary" : "soft"}
                  aria-pressed={d.id === decor.id}
                  onClick={() => choose(d.id)}
                >
                  {decorLabel(d.id)}
                </button>
              ))}
            </div>
          )}
          {inTauri && (
            <button className="quiet" onClick={() => openGardenFolder()}>
              Mon dossier d’images
            </button>
          )}
        </div>
        <div className="objects">
          {decor.objects.map((o) => (
            <Card
              key={o.id}
              object={o}
              state={here.has(o.id) ? "placed" : credits > 0 && freeSlot(decor, o.id, placed) !== null ? "ready" : "later"}
              onPlace={() => place(o.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
