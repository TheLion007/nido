import { tr } from "./lang";
import { getSetting, setSetting } from "./db/repo";

/** Ce que tu choisis pour l’accueil : les widgets affichés, leur place et leur style. */
export const WIDGETS = [
  { id: "tasks", label: tr("Mes tâches du jour") },
  { id: "timer", label: tr("Ton temps de projet") },
  { id: "water", label: tr("Le verre d’eau") },
  { id: "mood", label: tr("Mon humeur") },
  { id: "speech", label: tr("La petite phrase") },
] as const;

export type WidgetId = (typeof WIDGETS)[number]["id"];

/** Place d’un widget : 0 = tout à gauche ou en haut, 1 = tout à droite ou en bas. */
export interface Place {
  x: number;
  y: number;
}

export interface Size {
  w?: number;
  h?: number;
}

/** La disposition d’une page : les places choisies, les tailles et ce qui est caché. */
export interface Layout {
  places: Record<string, Place | undefined>;
  sizes: Record<string, Size | undefined>;
  hidden: string[];
}

export const homeDefaults = (): Layout => ({
  places: {
    tasks: { x: 1, y: 0 },
    timer: { x: 1, y: 1 },
    water: { x: 0, y: 1 },
    mood: { x: 0.43, y: 1 },
    speech: { x: 0.17, y: 0.26 },
  },
  sizes: {},
  hidden: [],
});

// Dans Tâches, les places d’origine sont données par la feuille de style.
export const boardDefaults = (): Layout => ({ places: {}, sizes: {}, hidden: [] });

export async function loadLayout(key: string, layout: Layout): Promise<Layout> {
  try {
    const saved = JSON.parse((await getSetting(key)) ?? "{}") as Partial<Layout>;
    Object.assign(layout.places, saved.places);
    // Les anciens réglages de taille (un simple nombre) sont ignorés.
    for (const [id, size] of Object.entries(saved.sizes ?? {})) if (typeof size === "object") layout.sizes[id] = size;
    layout.hidden = saved.hidden ?? [];
  } catch {
    // Réglage illisible : on repart de la disposition d’origine.
  }
  return layout;
}

export const saveLayout = (key: string, layout: Layout) => setSetting(key, JSON.stringify(layout));

export const STYLES = [
  { id: "verre", label: tr("Verre clair") },
  { id: "creme", label: tr("Crème, très lisible") },
  { id: "argile", label: tr("Pâte à modeler") },
  { id: "nuit", label: tr("Soir tranquille") },
] as const;

export type Style = (typeof STYLES)[number]["id"];

export const applyStyle = (style: Style) => {
  document.documentElement.dataset.style = style;
};

export const currentStyle = () => (document.documentElement.dataset.style ?? "verre") as Style;

export const TINTS = [
  { id: "", label: tr("Naturel"), color: "#c4d98c" },
  { id: "rose", label: tr("Rose"), color: "#f4b9c9" },
  { id: "peche", label: tr("Pêche"), color: "#f7c59b" },
  { id: "jaune", label: tr("Jaune"), color: "#f4dc84" },
  { id: "bleu", label: tr("Bleu"), color: "#a8d1ea" },
  { id: "lavande", label: tr("Lavande"), color: "#cbbcea" },
] as const;

export type Tint = (typeof TINTS)[number]["id"];

export function applyTint(tint: Tint) {
  const root = document.documentElement;
  const found = TINTS.find((t) => t.id === tint);
  if (found?.id) {
    root.dataset.tint = found.id;
    root.style.setProperty("--tint", found.color);
  } else {
    delete root.dataset.tint;
    root.style.removeProperty("--tint");
  }
}

export const currentTint = () => (document.documentElement.dataset.tint ?? "") as Tint;

export function saveTint(tint: Tint) {
  applyTint(tint);
  return setSetting("widget_tint", tint);
}

export async function loadStyle() {
  applyStyle(((await getSetting("widget_style")) as Style | null) ?? "verre");
  applyTint(((await getSetting("widget_tint")) as Tint | null) ?? "");
}

export function saveStyle(style: Style) {
  applyStyle(style);
  return setSetting("widget_style", style);
}
