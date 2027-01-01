import { useEffect, useState } from "react";
import { gardenImage, imageKey } from "./images";

/** Une image du dossier du jardin, ou rien tant qu'elle charge. */
export function useGardenImage(path: string | null, cutout = true): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const key = path ? imageKey(path) : null;
  useEffect(() => {
    let alive = true;
    if (!path) setUrl(null);
    else
      gardenImage(path, cutout)
        .then((u) => alive && setUrl(u))
        .catch(console.error);
    return () => {
      alive = false;
    };
  }, [key, path, cutout]);
  return url;
}
