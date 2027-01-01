import { tr } from "../lang";
import { Placed } from "../db/repo";
import { LAYOUT } from "./layout";

/** Les prix en graines (une tâche faite = une graine). Change-les si tu veux. */
export const PRICES = { small: 3, medium: 5, large: 8, rose: 12 };

/** Les petits bibelots et les grandes pièces ; tout le reste est au prix moyen. */
const SMALL = new Set([
  "papillon-bleu", "coccinelle", "abeille", "lapin", "grenouille", "nid-d-oeufs", "panier-de-fraises", "panier-de-pommes",
  "panier-de-noisettes", "champignons", "champignons-rouges", "chocolat-chaud", "flocons", "feuilles-qui-volent", "herisson",
  "lanterne-de-papier", "lanterne-citrouille", "arrosoir-fleuri", "service-a-the",
]);
const LARGE = new Set([
  "banc", "brouette", "hamac", "fontaine", "petit-pont", "mare-aux-canards", "balancoire", "banc-d-automne",
  "brouette-de-courges", "citrouilles", "ours-polaire", "igloo", "luge", "torii", "petit-pont-rouge", "bassin-koi",
  "cerisier-japonais", "cerisier-en-pot",
]);

export const priceOf = ({ id }: { id: string }) =>
  id === ROSE ? PRICES.rose : SMALL.has(id) ? PRICES.small : LARGE.has(id) ? PRICES.large : PRICES.medium;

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

/** Comment chacun bouge, tout doucement. Ceux qui ne sont pas ici restent tranquilles. */
const MOTION: Record<string, string> = {
  "oisillon-nid": "breathe", chats: "breathe", "ver-de-terre": "sway",
  "papillon-bleu": "flutter", papillons: "flutter", abeille: "hover", "cerf-volant": "kite",
  "feuilles-qui-volent": "drift", flocons: "drift",
  coccinelle: "stroll", tortue: "stroll", canetons: "waddle",
  lapin: "hop", grenouille: "hop",
  mouton: "breathe", renard: "breathe", ecureuil: "breathe", hibou: "breathe", herisson: "breathe", pingouin: "waddle",
  "ours-polaire": "breathe", "ourson-polaire": "waddle", renne: "breathe", phoque: "breathe", panda: "breathe",
  grue: "sway", "chat-porte-bonheur": "breathe",
  tournesols: "sway", tulipes: "sway", bambous: "sway", carillon: "sway", "lanterne-de-papier": "sway",
  "arrosoir-fleuri": "sway", "cerisier-japonais": "sway", "cerisier-en-pot": "sway",
};
export const motionOf = (id: string) => MOTION[id] ?? "";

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
  ete: tr("Été"),
  automne: tr("Automne"),
  hiver: tr("Hiver"),
  printemps: tr("Printemps"),
  japonais: tr("Japonais"),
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
  /** Les images « yeux fermés » disponibles. */
  blink: Set<string>;
}

/** « banc.clin.png » : le même objet, les yeux fermés. */
const isClin = (path: string) => /\.clin\.[^.]+$/i.test(path);
export const clinOf = (path: string) => path.replace(/(\.[^.]+)$/, ".clin$1");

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
    const dropped = here.filter((f) => f.split("/").length === 4 && f.split("/")[2] === "objets" && !isClin(f));
    const objects = known(id).map((o) => ({ ...o, file: dropped.find((f) => stem(f) === o.id) ?? null }));
    for (const file of dropped) {
      const name = stem(file);
      if (objects.some((o) => o.id === name)) continue;
      objects.push({ id: name, label: pretty(name), width: 6, spot: null, file });
    }
    // La rose blanche se range à la fin de la liste.
    objects.sort((a, b) => Number(a.id === ROSE) - Number(b.id === ROSE));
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
      blink: new Set(here.filter(isClin)),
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

/** Les graines qu'il te reste. */
export function seedsLeft(done: number, placed: Placed[]): number {
  return Math.max(0, done - placed.reduce((sum, p) => sum + p.price, 0));
}

/** La rose blanche est la toute fin : tout le reste du décor doit être planté. */
export function roseReady(decor: Decor, placed: Placed[]): boolean {
  const here = new Set(placed.filter((p) => p.decor === decor.id).map((p) => p.object));
  return decor.objects.every((o) => o.id === ROSE || !o.spot || here.has(o.id));
}
