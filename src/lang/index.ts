/**
 * Les langues de Nido. La phrase française sert de clé ; `texts.txt` donne les autres.
 * La langue est choisie une fois au démarrage : changer de langue recharge l'appli.
 */
import texts from "./texts.txt?raw";

export const LANGS = [
  { id: "fr", label: "Français", locale: "fr-FR" },
  { id: "en", label: "English", locale: "en-GB" },
  { id: "es", label: "Español", locale: "es-ES" },
  { id: "de", label: "Deutsch", locale: "de-DE" },
] as const;

export type Lang = (typeof LANGS)[number]["id"];

const known = (id: string | null | undefined): Lang | null => LANGS.find((l) => l.id === id)?.id ?? null;

// Ton choix, sinon la langue de l'ordinateur, sinon l'anglais.
export const lang: Lang = known(localStorage.getItem("nido-lang")) ?? known(navigator.language.slice(0, 2)) ?? "en";
export const locale = LANGS.find((l) => l.id === lang)!.locale;
document.documentElement.lang = lang;

const column = LANGS.findIndex((l) => l.id === lang);
const words = new Map(
  texts
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split("|"))
    .map((cells) => [cells[0], cells[column]]),
);

/** La phrase dans ta langue, avec les {x} remplis. Une phrase inconnue reste telle quelle. */
export function tr(french: string, values: Record<string, string | number> = {}): string {
  const text = words.get(french) ?? french;
  return text.replace(/\{(\w+)\}/g, (all, name) => (name in values ? String(values[name]) : all));
}

export function chooseLang(next: Lang) {
  localStorage.setItem("nido-lang", next);
  window.location.reload();
}
