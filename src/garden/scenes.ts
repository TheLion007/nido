import { isMine } from "./images";

/**
 * Les objets livrés sont rendus dans leur décor (outils/jardin3d/scene.py) : ombre au sol, herbe devant.
 * scene.json dit où tombe chaque image, en % du décor.
 */
export interface InScene {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Le pied de l’objet. */
  x: number;
  y: number;
}

const all = import.meta.glob<Record<string, InScene>>("../assets/decors/*/scene.json", { eager: true, import: "default" });

/** L’image posée dans le décor et sa place. Null pour ce qui vole et pour tes propres images. */
export function inScene(decor: string, file: string | null): { file: string; place: InScene } | null {
  if (!file || isMine(file)) return null;
  const name = file.slice(file.lastIndexOf("/") + 1).replace(/\.[^.]+$/, "");
  const place = all[`../assets/decors/${decor}/scene.json`]?.[name];
  return place ? { file: `decors/${decor}/scene/${name}.png`, place } : null;
}
