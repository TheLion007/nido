import { useEffect, useState } from "react";
import { COMPANIONS, ROSE, Spot, spotOf } from "./catalog";
import { gardenImage, imageKey } from "./images";
import { Garden } from "./useGarden";

const at = ({ x, y }: Spot, width?: number) => ({
  left: `${x}%`,
  bottom: `${100 - y}%`,
  width: width ? `${width}%` : undefined,
  zIndex: Math.round(y),
});

interface Item {
  key: string;
  file: string | null;
  spot: Spot;
  width: number;
  label?: string;
  ghost?: boolean;
}

/** Un jardin entier, images déjà prêtes. */
interface Shown {
  decor: string;
  background: string | null;
  items: (Item & { url: string | null; fresh: boolean })[];
}

function describe({ decor, placed }: Garden) {
  const here = placed.filter((p) => p.decor === decor.id);
  const rose = decor.objects.find((o) => o.id === ROSE);
  const items: Item[] = [];
  // L'image provisoire contient déjà les compagnons et la rose pâle.
  if (decor.background) {
    for (const c of COMPANIONS) {
      const file = decor.companions[c.file] ?? null;
      if (file) items.push({ key: c.file, file, spot: c.spot, width: c.width });
    }
    if (rose?.file && rose.spot && !here.some((p) => p.object === ROSE))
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
  const signature = JSON.stringify([wanted, version(wanted.background), wanted.items.map((i) => version(i.file))]);
  const [shown, setShown] = useState<Shown | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([ready(wanted.background, false), ...wanted.items.map((i) => ready(i.file, true))]).then(
      ([background, ...urls]) => {
        if (!alive) return; // Un autre décor a été demandé entre-temps.
        setShown((old) => ({
          decor: wanted.decor,
          background,
          items: wanted.items.map((item, n) => ({
            ...item,
            url: urls[n],
            // Seul un objet posé à l'instant apparaît doucement.
            fresh: old?.decor === wanted.decor && (old.items.find((o) => o.key === item.key)?.fresh ?? true),
          })),
        }));
      },
    );
    return () => {
      alive = false;
    };
  }, [signature]);

  return (
    <div
      className="scene"
      aria-hidden="true"
      style={shown?.background ? { backgroundImage: `url("${shown.background}")` } : undefined}
    >
      {shown?.items.map(({ key, url, spot, width, label, ghost, fresh, file }) =>
        url ? (
          <img
            key={shown.decor + key}
            className={`piece ${ghost ? "ghost" : ""} ${fresh ? "fresh" : ""}`}
            src={url}
            alt=""
            style={at(spot, width)}
          />
        ) : file || !label ? null : (
          // Pas encore d'image : une petite étiquette garde la place.
          <span key={shown.decor + key} className="piece tag glass" style={at(spot)}>
            🌱 {label}
          </span>
        ),
      )}
    </div>
  );
}
