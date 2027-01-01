import { useEffect, useState } from "react";
import { Change } from "./components/Movable";
import { Layout, loadLayout, saveLayout } from "./prefs";

/** La disposition d’une page : chargée, modifiée, puis gardée. */
export function useLayout(key: string, defaults: () => Layout) {
  const [layout, setLayout] = useState<Layout | null>(null);
  useEffect(() => {
    loadLayout(key, defaults()).then(setLayout);
  }, [key, defaults]);

  function update(next: (old: Layout) => Layout, keep = true) {
    setLayout((old) => {
      if (!old) return old;
      const result = next(old);
      if (keep) saveLayout(key, result);
      return result;
    });
  }

  const change = (id: string) => (c: Change, done: boolean) =>
    update(
      (old) => ({
        ...old,
        places: c.place ? { ...old.places, [id]: c.place } : old.places,
        sizes: c.size ? { ...old.sizes, [id]: c.size } : old.sizes,
      }),
      done,
    );

  return { layout, update, change, reset: () => update((old) => ({ ...defaults(), hidden: old.hidden })) };
}
