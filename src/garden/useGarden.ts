import { useCallback, useEffect, useRef, useState } from "react";
import { doneForGarden, getSetting, Placed, placedItems, placeItem, setSetting } from "../db/repo";
import { buildDecors, Decor, freeSlot, priceOf, ROSE, roseReady, seedsLeft } from "./catalog";
import { listGardenFiles } from "./images";

export interface Garden {
  decors: Decor[];
  decor: Decor;
  placed: Placed[];
  seeds: number;
  /** L'objet qu'on regarde avant de l'acheter. */
  preview: string | null;
  look: (objectId: string | null) => void;
  refresh: () => Promise<void>;
  buy: (objectId: string) => Promise<void>;
  choose: (decorId: string) => Promise<void>;
}

export function useGarden(ready: boolean): Garden {
  const [decors, setDecors] = useState<Decor[]>(() => buildDecors([]));
  const [current, setCurrent] = useState("ete");
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [done, setDone] = useState(0);
  const [preview, look] = useState<string | null>(null);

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
    // Une tâche faite : le compteur de graines suit tout de suite.
    window.addEventListener("nido:graine", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("nido:graine", refresh);
    };
  }, [ready, refresh]);

  const decor = decors.find((d) => d.id === current) ?? decors[0];
  const seeds = seedsLeft(done, placed);

  const placing = useRef(false);

  async function buy(objectId: string) {
    // Un seul geste à la fois : un double clic ne pose pas deux objets.
    if (placing.current) return;
    placing.current = true;
    try {
      const bought = await buyOne(objectId);
      look(null);
      // La fête n'a lieu que pour un vrai achat.
      if (bought) window.dispatchEvent(new CustomEvent("nido:achat", { detail: objectId }));
    } finally {
      placing.current = false;
    }
  }

  async function buyOne(objectId: string) {
    const now = await placedItems();
    const object = decor.objects.find((o) => o.id === objectId);
    if (!object || seedsLeft(await doneForGarden(), now) < priceOf(object)) return false;
    if (objectId === ROSE && !roseReady(decor, now)) return false;
    if (now.some((p) => p.decor === decor.id && p.object === objectId)) return false;
    const slot = freeSlot(decor, objectId, now);
    if (slot === null) return false;
    await placeItem({ decor: decor.id, object: objectId, slot, price: priceOf(object) });
    await refresh();
    return true;
  }

  async function choose(decorId: string) {
    look(null);
    setCurrent(decorId);
    await setSetting("decor", decorId);
  }

  return { decors, decor, placed, seeds, preview, look, refresh, buy, choose };
}
