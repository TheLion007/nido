import { Placed } from "../db/repo";
import { LAYOUT } from "./layout";

/** Un objet à débloquer toutes les N tâches faites. Change ce nombre si tu veux. */
export const TASKS_PER_OBJECT = 5;

/** Position sur le décor, en % : x au centre, y au pied de l'objet. */
export interface Spot {
  x: number;
  y: number;
}

/** Emplacements de réserve, pour les objets que tu ajoutes toi-même. */
export const SLOTS: Spot[] = [
  { x: 45, y: 39 },
  { x: 60, y: 38 },
  { x: 75, y: 39 },
  { x: 90, y: 42 },
  { x: 91, y: 63 },
];

export const ROSE = "rose-blanche";
/** Un objet prévu a sa place à lui ; les autres prennent un emplacement de réserve. */
export const OWN_SPOT = -1;

/** Les compagnons, posés sur le décor quand leur image existe. L'oisillon est dans la fourche de l'arbre. */
export const COMPANIONS: { file: string; width: number; spot: Spot }[] = [
  { file: "oisillon-nid", width: 10, spot: { x: 26.5, y: 39.5 } },
  { file: "chats", width: 13, spot: { x: 43, y: 72 } },
  { file: "ver-de-terre", width: 8, spot: { x: 25.5, y: 73 } },
];

export interface GardenObject {
  id: string;
  label: string;
  /** Largeur en % du décor. */
  width: number;
  spot: Spot | null;
}

const known = (decor: string): GardenObject[] =>
  (LAYOUT[decor] ?? []).map(({ id, label, width, x, y }) => ({ id, label, width, spot: { x, y } }));

const ORDER = ["ete", "printemps", "automne", "hiver", "japonais"];
const rank = (id: string) => (ORDER.indexOf(id) + 1 || ORDER.length + 1);

const DECOR_LABELS: Record<string, string> = {
  ete: "Été",
  automne: "Automne",
  hiver: "Hiver",
  printemps: "Printemps",
  japonais: "Japonais",
};

const pretty = (name: string) => {
  const text = name.replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};
export const decorLabel = (id: string) => DECOR_LABELS[id] ?? pretty(id);

export interface Decor {
  id: string;
  background: string | null;
  companions: Record<string, string>;
  objects: (GardenObject & { file: string | null })[];
}

const stem = (path: string) => path.slice(path.lastIndexOf("/") + 1).replace(/\.[^.]+$/, "").toLowerCase();

/** Construit les décors à partir des fichiers du dossier (« decors/ete/objets/banc.png »). */
export function buildDecors(files: string[]): Decor[] {
  const ids = new Set(["ete"]);
  for (const f of files) {
    const [, id, ...rest] = f.split("/");
    // Un nouveau dossier devient un décor dès qu'il a son fond.
    if (rest.length === 1 && stem(rest[0]) === "fond") ids.add(id);
  }
  return [...ids]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((id) => {
    const here = files.filter((f) => f.split("/")[1] === id);
    const top = here.filter((f) => f.split("/").length === 3);
    const dropped = here.filter((f) => f.split("/").length === 4 && f.split("/")[2] === "objets");
    const objects = known(id).map((o) => ({ ...o, file: dropped.find((f) => stem(f) === o.id) ?? null }));
    for (const file of dropped) {
      const name = stem(file);
      if (objects.some((o) => o.id === name)) continue;
      objects.push({ id: name, label: pretty(name), width: 6, spot: null, file });
    }
    return {
      id,
      background: top.find((f) => stem(f) === "fond") ?? null,
      companions: Object.fromEntries(
        COMPANIONS.flatMap((c) => {
          const file = top.find((f) => stem(f) === c.file);
          return file ? [[c.file, file]] : [];
        }),
      ),
      objects,
    };
  });
}

/** Où poser l'objet : sa place, ou le premier emplacement de réserve libre. Null si le décor est plein. */
export function freeSlot(decor: Decor, objectId: string, placed: Placed[]): number | null {
  if (decor.objects.find((o) => o.id === objectId)?.spot) return OWN_SPOT;
  const taken = new Set(placed.filter((p) => p.decor === decor.id).map((p) => p.slot));
  const free = SLOTS.findIndex((_, i) => !taken.has(i));
  return free < 0 ? null : free;
}

export const spotOf = (object: GardenObject | undefined, slot: number): Spot =>
  object?.spot ?? SLOTS[Math.max(0, slot) % SLOTS.length];

export function available(done: number, placed: Placed[]): number {
  return Math.max(0, Math.floor(done / TASKS_PER_OBJECT) - placed.length);
}
