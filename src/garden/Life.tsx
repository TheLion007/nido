import { tr } from "../lang";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { createChime } from "../components/chime";
import { purr } from "../components/purr";
import { COMMENTS } from "./comments";

/** Un endroit du décor, en %. */
export interface Anchor {
  x: number;
  y: number;
}

/** Ce qui réagit à toi : les chats qu'on caresse, la fête d'un achat, les mots de l'oisillon. */
export default function Life({ preview, anchor }: { preview: string | null; anchor: (key: string) => Anchor | null }) {
  const [sleepy, setSleepy] = useState(0);
  const [party, setParty] = useState<{ id: string; at: Anchor } | null>(null);
  const [words, setWords] = useState<string | null>(null);
  const where = useRef(anchor);
  where.current = anchor;

  // Toucher les chats, ou passer doucement la souris dessus. Jamais à travers une carte ou un bouton.
  useEffect(() => {
    let stroked = 0;
    let busy = 0;
    const over = (e: PointerEvent) => {
      const target = e.target as Element;
      if (target.closest(".glass, button, input, textarea, select, a, label")) return false;
      const cats = document.querySelector('.scene [data-key="chats"]')?.getBoundingClientRect();
      return !!cats && e.clientX > cats.left && e.clientX < cats.right && e.clientY > cats.top && e.clientY < cats.bottom;
    };
    const wake = () => {
      if (Date.now() < busy) return;
      busy = Date.now() + 4000;
      stroked = 0;
      purr();
      setSleepy((n) => n + 1);
    };
    const down = (e: PointerEvent) => over(e) && wake();
    const move = (e: PointerEvent) => {
      if (!over(e)) return void (stroked = 0);
      stroked += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (stroked > 220) wake();
    };
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  useEffect(() => {
    if (!sleepy) return;
    const id = setTimeout(() => setSleepy(0), 3800);
    return () => clearTimeout(id);
  }, [sleepy]);

  useEffect(() => {
    const bought = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const at = where.current(id);
      if (at) setParty({ id, at });
      setWords(tr("C’est planté ! {x}", { x: COMMENTS[id] ?? "" }));
      const chime = createChime();
      [0, 180, 360].forEach((delay) => setTimeout(chime.play, delay));
      setTimeout(chime.close, 3500);
    };
    window.addEventListener("nido:achat", bought);
    return () => window.removeEventListener("nido:achat", bought);
  }, []);

  useEffect(() => {
    if (preview) setWords(COMMENTS[preview] ?? tr("Oh, du nouveau pour le jardin !"));
  }, [preview]);

  useEffect(() => {
    if (!party) return;
    const id = setTimeout(() => setParty(null), 2600);
    return () => clearTimeout(id);
  }, [party]);

  useEffect(() => {
    if (!words) return;
    const id = setTimeout(() => setWords(null), 7000);
    return () => clearTimeout(id);
  }, [words]);

  const cats = where.current("chats");
  return (
    <div className="life">
      {words && <p className="bird-words glass" role="status">{words}</p>}
      {sleepy > 0 && cats && (
        <p key={sleepy} className="cat-words glass" style={{ left: `${cats.x}%`, bottom: `${100 - cats.y}%` }}>
          {tr("Rrrr… rrrr…")}{" "}<span>z</span><span>z</span><span>Z</span>
        </p>
      )}
      {party && (
        <div className="party" style={{ left: `${party.at.x}%`, top: `${party.at.y}%` }}>
          {Array.from({ length: 14 }, (_, n) => (
            <span key={n} style={{ "--a": `${(n / 14) * 360}deg`, animationDelay: `${(n % 3) * 0.08}s` } as CSSProperties}>
              {["✨", "🌸", "🌱"][n % 3]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
