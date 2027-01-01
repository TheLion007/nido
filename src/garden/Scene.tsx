import { useEffect, useState } from "react";
import Ambient from "./Ambient";
import Life, { Anchor } from "./Life";
import { clinOf, COMPANIONS, freeSlot, motionOf, ROSE, Spot, spotOf } from "./catalog";
import { gardenImage, imageKey } from "./images";
import { InScene, inScene } from "./scenes";
import { Garden } from "./useGarden";

const at = ({ x, y }: Spot, width?: number) => ({
  left: `${x}%`,
  bottom: `${100 - y}%`,
  width: width ? `${width}%` : undefined,
  zIndex: Math.round(y),
});

const inPlace = ({ left, top, width, height, y }: InScene) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
  zIndex: Math.round(y),
});

/** Posé dans l’herbe, on ne se déplace pas : on respire ou on se balance sur place. */
const grounded = (motion: string) => (["", "sway"].includes(motion) ? motion : "breathe");

interface Item {
  key: string;
  file: string | null;
  spot: Spot;
  width: number;
  label?: string;
  ghost?: boolean;
  /** Montré pour voir, pas encore acheté. */
  preview?: boolean;
  /** L’image « yeux fermés », pour le clignement. */
  lids?: string | null;
  /** Rendu dans le décor : sa place exacte. */
  place?: InScene;
}

/** Un jardin entier, images déjà prêtes. */
interface Shown {
  decor: string;
  background: string | null;
  items: (Item & { url: string | null; lidsUrl: string | null; fresh: boolean })[];
}

function describe({ decor, placed, preview }: Garden) {
  const here = placed.filter((p) => p.decor === decor.id);
  const rose = decor.objects.find((o) => o.id === ROSE);
  const items: Item[] = [];
  // L'image provisoire contient déjà les compagnons et la rose pâle.
  if (decor.background) {
    for (const c of COMPANIONS) {
      const file = decor.companions[c.file] ?? null;
      if (file) items.push({ key: c.file, file, spot: c.spot, width: c.width });
    }
    if (rose?.file && rose.spot && preview !== ROSE && !here.some((p) => p.object === ROSE))
      items.push({ key: "rose-fantome", file: rose.file, spot: rose.spot, width: rose.width, ghost: true });
  }
  for (const p of here) {
    const object = decor.objects.find((o) => o.id === p.object);
    items.push({
      key: p.object,
      file: object?.file ?? null,
      spot: spotOf(object, p.slot),
      width: object?.width ?? 6,
      label: object?.label ?? p.object,
    });
  }
  const seen = decor.objects.find((o) => o.id === preview);
  const slot = seen && freeSlot(decor, seen.id, placed);
  if (seen && slot !== null && slot !== undefined && !here.some((p) => p.object === seen.id))
    items.push({ key: seen.id, file: seen.file, spot: spotOf(seen, slot), width: seen.width, label: seen.label, preview: true });
  for (const item of items) {
    const scenic = decor.background ? inScene(decor.id, item.file) : null;
    if (scenic) Object.assign(item, scenic);
  }
  for (const item of items)
    item.lids = item.file && !item.ghost && decor.blink.has(clinOf(item.file)) ? clinOf(item.file) : null;
  return { decor: decor.id, background: decor.background, items };
}

/** Les images déjà décodées restent en mémoire : elles s'affichent sans délai. */
const decoded = new Map<string, HTMLImageElement>();

/** Charge et décode une image avant qu'elle soit montrée. Null si elle ne peut pas l'être. */
async function ready(path: string | null, cutout: boolean): Promise<string | null> {
  if (!path) return null;
  try {
    const url = await gardenImage(path, cutout);
    let image = decoded.get(url);
    if (!image) {
      image = new Image();
      image.src = url;
      decoded.set(url, image);
    }
    await image.decode();
    return url;
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** Le jardin en plein écran, derrière chaque page. */
export default function Scene({ garden }: { garden: Garden }) {
  const wanted = describe(garden);
  const version = (path: string | null) => path && imageKey(path);
  const signature = JSON.stringify([wanted, version(wanted.background), wanted.items.map((i) => [version(i.file), version(i.lids ?? null)])]);
  const [shown, setShown] = useState<Shown | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      ready(wanted.background, false),
      ...wanted.items.map((i) => ready(i.file, !i.place)),
      ...wanted.items.map((i) => ready(i.lids ?? null, !i.place)),
    ]).then(([background, ...urls]) => {
        if (!alive) return; // Un autre décor a été demandé entre-temps.
      setShown((old) => ({
          decor: wanted.decor,
          background,
          items: wanted.items.map((item, n) => ({
            ...item,
            url: urls[n],
            lidsUrl: urls[wanted.items.length + n],
            // Seul un objet posé à l'instant apparaît doucement.
            fresh: old?.decor === wanted.decor && (old.items.find((o) => o.key === item.key)?.fresh ?? true),
          })),
        }));
    });
    return () => {
      alive = false;
    };
  }, [signature]);

  // Où se trouve quelqu’un : les chats par leur tête, un objet par son milieu.
  const anchor = (key: string): Anchor | null => {
    const item = shown?.items.find((i) => i.key === key);
    if (!item) return null;
    const p = item.place;
    if (key === "chats") return p ? { x: p.left + p.width / 2, y: p.top } : { x: item.spot.x, y: item.spot.y - 10 };
    return p ? { x: p.x, y: p.top + p.height / 2 } : { x: item.spot.x, y: item.spot.y - 4 };
  };

  return (
    <div
      className="scene"
      aria-hidden="true"
      style={shown?.background ? { backgroundImage: `url("${shown.background}")` } : undefined}
    >
      {shown?.items.map(({ key, url, lidsUrl, spot, width, label, ghost, preview, fresh, file, place }, n) =>
        url ? (
          <span
            key={shown.decor + key}
            data-key={key}
            className={`piece ${place ? "in-scene" : ""} ${ghost ? "ghost" : ""} ${fresh ? "fresh" : ""} ${preview ? "preview" : ""}`}
            style={place ? inPlace(place) : at(spot, width)}
          >
            {/* Chacun son rythme : ils ne bougent pas tous ensemble. */}
            <span className={`move ${place ? grounded(motionOf(key)) : motionOf(key)}`} style={{ animationDelay: `${-n * 1.7}s` }}>
              <img src={url} alt="" />
              {lidsUrl && <img className="lids" src={lidsUrl} alt="" style={{ animationDelay: `${-n * 2.3}s` }} />}
            </span>
          </span>
        ) : file || !label ? null : (
          // Pas encore d'image : une petite étiquette garde la place.
          <span key={shown.decor + key} className="piece tag glass" style={at(spot)}>
            🌱 {label}
          </span>
        ),
      )}
      {shown?.background && <Ambient decor={shown.decor} />}
      {shown?.background && <Life preview={garden.preview} anchor={anchor} />}
    </div>
  );
}
