import { useEffect, useRef, useState } from "react";
import { decorLabel, freeSlot, GardenObject, priceOf, ROSE, roseReady, spotOf } from "../garden/catalog";
import { openGardenFolder } from "../garden/images";
import { inScene } from "../garden/scenes";
import { useGardenImage } from "../garden/Sprite";
import { Garden } from "../garden/useGarden";
import { inTauri } from "../db";

const seedCount = (n: number) => `${n} graine${n > 1 ? "s" : ""}`;

type Item = GardenObject & { file: string | null };

function Card(props: { object: Item; placed: boolean; seen: boolean; affordable: boolean; onLook: () => void }) {
  const url = useGardenImage(props.object.file);
  const state = props.placed ? "placed" : props.affordable ? "ready" : "later";
  return (
    <button
      className={`object ${state} ${props.seen ? "seen" : ""}`}
      disabled={props.placed}
      aria-pressed={props.seen}
      onClick={props.onLook}
    >
      <span className="thumb">{url ? <img src={url} alt="" /> : "🌱"}</span>
      <strong>{props.object.label}</strong>
      <small>{props.placed ? "dans ton jardin" : `🌱 ${priceOf(props.object)}`}</small>
    </button>
  );
}

/** L'objet choisi, en grand : tu le vois dans le jardin avant de l'acheter. */
function Preview(props: { object: Item; seeds: number; locked: boolean; left: boolean; onBuy: () => void; onClose: () => void }) {
  const url = useGardenImage(props.object.file);
  const price = priceOf(props.object);
  const missing = price - props.seeds;
  return (
    <aside className={`preview-card glass ${props.left ? "left" : ""}`} aria-label={props.object.label}>
      {url && <img src={url} alt="" />}
      <h2>{props.object.label}</h2>
      <p>
        {props.locked
          ? "La rose blanche se plante tout à la fin, quand le reste du décor est là."
          : missing > 0
            ? `Il te manque ${seedCount(missing)}. Rien ne presse.`
            : `Il coûte ${seedCount(price)}, tu en as ${props.seeds}.`}
      </p>
      <button className="primary" disabled={props.locked || missing > 0} onClick={props.onBuy}>
        Acheter · 🌱 {price}
      </button>
      <button className="quiet" onClick={props.onClose}>Pas maintenant</button>
    </aside>
  );
}

export default function GardenPage({ garden }: { garden: Garden }) {
  const { decor, decors, placed, seeds, preview, look, refresh, buy, choose } = garden;
  const [dreaming] = useState(() => Math.random() < 0.35);
  useEffect(() => {
    refresh();
    // En quittant la page, l'aperçu s'en va.
    return () => look(null);
  }, [refresh, look]);

  // La longue liste défile : à la molette, ou avec les deux flèches.
  const list = useRef<HTMLDivElement>(null);
  const slide = (way: number) =>
    list.current?.scrollBy({ left: way * list.current.clientWidth * 0.8, behavior: "smooth" });
  useEffect(() => {
    list.current?.scrollTo({ left: 0 });
  }, [decor.id]);

  const here = new Set(placed.filter((p) => p.decor === decor.id).map((p) => p.object));
  const empty = decor.objects.length === 0;
  const full = !empty && decor.objects.every((o) => here.has(o.id) || freeSlot(decor, o.id, placed) === null);
  const roseWaiting = decor.objects.some((o) => o.id === ROSE) && !here.has(ROSE);
  const roseOpen = roseReady(decor, placed);
  const seen = decor.objects.find((o) => o.id === preview && !here.has(o.id));

  const worm = !roseWaiting || seen
    ? null
    : roseOpen
      ? "Psst… il ne manque plus que la rose blanche."
      : dreaming
        ? "Un jour, quand tout sera là, on plantera une rose blanche, toi et moi."
        : null;

  const message = empty
    ? "Ce décor attend ses objets : dépose des images dans son dossier « objets »."
    : full
    ? decors.length > 1
      ? "Ce décor est complet. Garde-le comme ça, ou passe à un autre."
      : "Ce décor est complet. Il reste comme tu l’as fait."
    : `🌱 Tu as ${seedCount(seeds)}. Chaque tâche faite en donne une. Touche un objet pour le voir.`;

  return (
    <div className="garden-page">
      <header>
        <h1>Ton jardin</h1>
        <p>Il pousse avec toi, et il ne recule jamais.</p>
      </header>
      {worm && <p className="worm glass">{worm}</p>}
      {seen && (
        <Preview
          key={seen.id}
          object={seen}
          seeds={seeds}
          locked={seen.id === ROSE && !roseOpen}
          // La fiche se met de l'autre côté, pour ne pas cacher l'objet.
          left={(inScene(decor.id, seen.file)?.place ?? spotOf(seen, Math.max(0, freeSlot(decor, seen.id, placed) ?? 0))).x > 55}
          onBuy={() => buy(seen.id)}
          onClose={() => look(null)}
        />
      )}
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
        <div className="shelf">
          <button className="soft arrow" aria-label="Objets précédents" onClick={() => slide(-1)}>‹</button>
          <div className="objects" ref={list} onWheel={(e) => list.current?.scrollBy({ left: e.deltaY })}>
            {decor.objects.map((o) => (
              <Card
                key={o.id}
                object={o}
                placed={here.has(o.id)}
                seen={o.id === preview}
                affordable={seeds >= priceOf(o) && (o.id !== ROSE || roseOpen)}
                onLook={() => look(o.id === preview ? null : o.id)}
              />
            ))}
          </div>
          <button className="soft arrow" aria-label="Objets suivants" onClick={() => slide(1)}>›</button>
        </div>
      </section>
    </div>
  );
}
