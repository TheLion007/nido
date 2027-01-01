import { useState } from "react";
import { useGardenImage } from "../garden/Sprite";

/** Quelques éléments du jardin autour des bulles. Rien à cliquer : juste à regarder. */
const PIECES = [
  { path: "decors/japonais/objets/lanterne-de-pierre.png", name: "lantern" },
  { path: "decors/japonais/objets/bassin-koi.png", name: "pond-koi" },
  { path: "decors/ete/objets/tournesols.png", name: "flowers" },
  { path: "decors/printemps/objets/tulipes.png", name: "tulips" },
  { path: "decors/printemps/objets/papillons.png", name: "butterflies" },
  { path: "decors/printemps/objets/papillons.png", name: "butterflies far" },
];

function Piece({ path, name }: { path: string; name: string }) {
  const url = useGardenImage(path);
  return url ? <img className={`deco ${name}`} src={url} alt="" /> : null;
}

export default function ZenDecor() {
  const [petals] = useState(() =>
    Array.from({ length: 22 }, () => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 90}%`,
      scale: 0.6 + Math.random() * 0.8,
      duration: `${18 + Math.random() * 16}s`,
      delay: `${-Math.random() * 30}s`,
    })),
  );

  return (
    <div className="zen-decor" aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={{ left: p.left, top: p.top, scale: p.scale, animationDuration: p.duration, animationDelay: p.delay }}
        />
      ))}
      {PIECES.map((p) => (
        <Piece key={p.name} {...p} />
      ))}
    </div>
  );
}
