import { tr } from "../lang";
import { useEffect, useRef, useState } from "react";
import { createChime } from "./chime";

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
}

const COUNT = 14;

/** Une place sur une grille lâche, pour que les bulles ne se recouvrent pas. */
const bubble = (id: number, cell: number): Bubble => ({
  id,
  x: (cell % 5) * 20 + 4 + Math.random() * 7,
  y: Math.floor(cell / 5) * 33 + 3 + Math.random() * 10,
  size: 70 + Math.random() * 45,
  delay: -Math.random() * 6,
});

/** Éclater des bulles. Rien à gagner, rien à perdre, rien n'est compté. */
export default function Bubbles() {
  const [bubbles, setBubbles] = useState<(Bubble | null)[]>(() =>
    Array.from({ length: 15 }, (_, cell) => (cell < COUNT ? bubble(cell, cell) : null)),
  );
  const [sound, setSound] = useState(true);
  const chime = useRef<ReturnType<typeof createChime> | null>(null);
  // Les petites gerbes de pétales laissées par les bulles.
  const [bursts, setBursts] = useState<Bubble[]>([]);
  useEffect(
    () => () => {
      chime.current?.close();
      chime.current = null;
    },
    [],
  );
  const next = useRef(COUNT);

  function pop(popped: Bubble) {
    const { id } = popped;
    if (sound) (chime.current ??= createChime()).play();
    if (!document.documentElement.classList.contains("still")) setBursts((all) => [...all, popped]);
    setBubbles((all) => {
      const cell = all.findIndex((b) => b?.id === id);
      if (cell < 0) return all;
      // Une nouvelle bulle naît à la place restée libre.
      const free = all.indexOf(null);
      const copy = [...all];
      copy[cell] = null;
      copy[free] = bubble(next.current++, free);
      return copy;
    });
  }

  return (
    <>
      <div className="pond">
        {bubbles.map(
          (b) =>
            b && (
              <button
                key={b.id}
                className="pop-bubble"
                aria-label={tr("Éclater une bulle")}
                style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size, animationDelay: `${b.delay}s` }}
                onClick={() => pop(b)}
              />
            ),
        )}
        {bursts.map((b) => (
          <span
            key={b.id}
            className="burst"
            aria-hidden="true"
            style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.size, height: b.size }}
            onAnimationEnd={(e) =>
              e.target === e.currentTarget && setBursts((all) => all.filter((other) => other.id !== b.id))
            }
          >
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} style={{ rotate: `${i * 60}deg` }} />
            ))}
          </span>
        ))}
      </div>
      <button className="quiet" aria-pressed={sound} onClick={() => setSound((on) => !on)}>
        {sound ? tr("Couper le son") : tr("Remettre le son")}
      </button>
    </>
  );
}
