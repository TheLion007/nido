import { invoke } from "@tauri-apps/api/core";
import { inTauri } from "../db";

const versions = new Map<string, number>();

/** Les décors 3D livrés avec Nido. Une image du même nom dans ton dossier la remplace. */
const bundled = new Map(
  Object.entries(
    import.meta.glob<string>("../assets/decors/**/*.png", { eager: true, query: "?url", import: "default" }),
  ).map(([file, url]) => [file.replace("../assets/", ""), url]),
);

const noExtension = (path: string) => path.replace(/\.[^./]+$/, "");

export async function listGardenFiles(): Promise<string[]> {
  const files = inTauri ? await invoke<[string, number][]>("garden_files") : [];
  versions.clear();
  files.forEach(([path, version]) => versions.set(path, version));
  const mine = files.map(([path]) => path);
  // Une image remplacée par la tienne ne cligne plus avec les yeux de l'ancienne.
  const replaced = new Set(mine.map(noExtension));
  return [...mine, ...[...bundled.keys()].filter((path) => !replaced.has(noExtension(path).replace(/\.clin$/, "")))].sort();
}

/** Une image déposée par toi, et non livrée avec Nido. */
export const isMine = (path: string) => versions.has(path);

/** Change quand l'image est remplacée. */
export const imageKey = (path: string) => `${path}@${versions.get(path) ?? 0}`;

export const openGardenFolder = () => invoke("garden_open");

const cache = new Map<string, Promise<string>>();

/** Adresse affichable d'une image déposée. `cutout` efface un fond uni et rogne les marges. */
export function gardenImage(path: string, cutout: boolean): Promise<string> {
  const key = imageKey(path);
  let url = cache.get(key);
  if (!url) {
    // Une version connue veut dire que l'image vient de ton dossier.
    const shipped = versions.has(path) ? undefined : bundled.get(path);
    const bytes = shipped
      ? fetch(shipped).then((r) => r.arrayBuffer())
      : invoke<ArrayBuffer>("garden_image", { path });
    url = bytes.then((data) => {
      const blob = new Blob([data], { type: "image/png" });
      return cutout ? cutOut(blob) : URL.createObjectURL(blob);
    });
    url.catch(() => cache.delete(key));
    cache.set(key, url);
  }
  return url;
}

async function cutOut(blob: Blob): Promise<string> {
  const source = await createImageBitmap(blob);
  const scale = Math.min(1, 700 / Math.max(source.width, source.height));
  const w = Math.max(1, Math.round(source.width * scale));
  const h = Math.max(1, Math.round(source.height * scale));
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h);
  removeFlatBackground(image);
  ctx.putImageData(image, 0, 0);

  // Rogne les marges vides pour que la taille et le pied de l'objet soient justes.
  let left = w,
    top = h,
    right = -1,
    bottom = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (image.data[(y * w + x) * 4 + 3] > 20) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  if (right < 0) return URL.createObjectURL(blob);
  const out = new OffscreenCanvas(right - left + 1, bottom - top + 1);
  out.getContext("2d")!.drawImage(canvas, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return URL.createObjectURL(await out.convertToBlob({ type: "image/png" }));
}

/** Si les quatre coins ont la même couleur opaque, on l'efface depuis les bords. */
export function removeFlatBackground({ data, width: w, height: h }: ImageData) {
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((p) => p * 4);
  if (corners.some((c) => data[c + 3] < 250)) return;
  const [r, g, b] = [data[corners[0]], data[corners[0] + 1], data[corners[0] + 2]];
  const distance = (i: number) => Math.hypot(data[i] - r, data[i + 1] - g, data[i + 2] - b);
  if (corners.some((c) => distance(c) > 40)) return;

  const magenta = r > 180 && b > 180 && g < 90;
  const limit = magenta ? 130 : 32;
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop()!;
    if (seen[p]) continue;
    seen[p] = 1;
    if (distance(p * 4) > limit) continue;
    data[p * 4 + 3] = 0;
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p >= w) stack.push(p - w);
    if (p < w * (h - 1)) stack.push(p + w);
  }
}
