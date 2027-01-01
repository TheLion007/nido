import { useCallback, useEffect, useRef, useState } from "react";
import { doneForGarden, getSetting, Placed, placedItems, placeItem, setSetting } from "../db/repo";
import { available, buildDecors, Decor, freeSlot } from "./catalog";
import { listGardenFiles } from "./images";

export interface Garden {
  decors: Decor[];
  decor: Decor;
  placed: Placed[];
  credits: number;
  refresh: () => Promise<void>;
  place: (objectId: string) => Promise<void>;
  choose: (decorId: string) => Promise<void>;
}

export function useGarden(ready: boolean): Garden {
  const [decors, setDecors] = useState<Decor[]>(() => buildDecors([]));
  const [current, setCurrent] = useState("ete");
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [done, setDone] = useState(0);

  const refresh = useCallback(async () => {
    const items = await placedItems();
    const tasks = await doneForGarden();
    const saved = (await getSetting("decor")) ?? "ete";
    // Sans le dossier d'images, le jardin reste là.
    const files = await listGardenFiles().catch((e) => void console.error(e));
    // Tout d'un coup, pour ne pas montrer un autre décor en passant.
    setPlaced(items);
    setDone(tasks);
    setCurrent(saved);
    if (files) setDecors(buildDecors(files));
  }, []);

  useEffect(() => {
    if (!ready) return;
    refresh();
    // Tu reviens sur Nido après avoir déposé une image : elle apparaît.
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [ready, refresh]);

  const decor = decors.find((d) => d.id === current) ?? decors[0];
  const credits = available(done, placed);

  const placing = useRef(false);

  async function place(objectId: string) {
    // Un seul geste à la fois : un double clic ne pose pas deux objets.
    if (placing.current) return;
    placing.current = true;
    try {
      await placeOne(objectId);
    } finally {
      placing.current = false;
    }
  }

  async function placeOne(objectId: string) {
    const now = await placedItems();
    if (available(await doneForGarden(), now) < 1) return;
    if (now.some((p) => p.decor === decor.id && p.object === objectId)) return;
    const slot = freeSlot(decor, objectId, now);
    if (slot === null) return;
    await placeItem({ decor: decor.id, object: objectId, slot });
    await refresh();
  }

  async function choose(decorId: string) {
    setCurrent(decorId);
    await setSetting("decor", decorId);
  }

  return { decors, decor, placed, credits, refresh, place, choose };
}
