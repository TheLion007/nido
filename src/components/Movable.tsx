import { KeyboardEvent, PointerEvent, ReactNode, useRef } from "react";
import { Place } from "../prefs";

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const MIN_SIZE = 0.8;
const MAX_SIZE = 1.8;

export interface Change {
  place?: Place;
  size?: number;
}

/** Suit la souris jusqu’au relâchement. Un simple clic ne bouge rien. */
function follow(e: PointerEvent, move: (dx: number, dy: number) => Change, done: (last: Change | null) => void) {
  const from = { x: e.clientX, y: e.clientY };
  let last: Change | null = null;
  const onMove = (m: globalThis.PointerEvent) => {
    const dx = m.clientX - from.x;
    const dy = m.clientY - from.y;
    if (!last && Math.hypot(dx, dy) < 5) return;
    last = move(dx, dy);
  };
  const onEnd = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onEnd);
    window.removeEventListener("pointercancel", onEnd);
    done(last);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onEnd);
  window.addEventListener("pointercancel", onEnd);
}

/**
 * Un widget qu’on attrape pour le poser où on veut, et qu’on agrandit par son coin.
 * Sans place choisie, il reste à celle prévue par la feuille de style.
 */
export default function Movable(props: {
  id: string;
  label: string;
  place?: Place;
  size?: number;
  /** Côté de la poignée tant que le widget n’a pas encore été déplacé. */
  corner?: { left?: boolean; up?: boolean };
  onChange: (change: Change, done: boolean) => void;
  children: ReactNode;
}) {
  const { place, size = 1 } = props;
  const box = useRef<HTMLDivElement>(null);

  // Où est le widget, et quelle place il reste autour.
  const measure = () => {
    const self = box.current!.getBoundingClientRect();
    const area = box.current!.parentElement!.getBoundingClientRect();
    return { left: self.left - area.left, top: self.top - area.top, width: self.width, height: self.height, area };
  };
  const placeAt = (left: number, top: number, width: number, height: number, area: DOMRect): Place => ({
    x: area.width > width ? clamp(left / (area.width - width)) : 0,
    y: area.height > height ? clamp(top / (area.height - height)) : 0,
  });

  const end = (last: Change | null) => {
    box.current?.classList.remove("dragging");
    if (last) props.onChange(last, true);
  };

  function grab(e: PointerEvent) {
    const target = e.target as HTMLElement;
    // Les boutons, les champs, les tâches et les barres de défilement gardent leur rôle.
    if (e.button !== 0 || target.closest("button, input, label, a, [data-drag]")) return;
    if (target.scrollHeight > target.clientHeight && e.nativeEvent.offsetX > target.clientWidth) return;
    const at = measure();
    follow(
      e,
      (dx, dy) => {
        box.current?.classList.add("dragging");
        const change = { place: placeAt(at.left + dx, at.top + dy, at.width, at.height, at.area) };
        props.onChange(change, false);
        return change;
      },
      end,
    );
  }

  // La poignée de taille est dans le coin tourné vers le centre : il reste toujours de la place.
  const left = place ? place.x > 0.6 : !!props.corner?.left;
  const up = place ? place.y > 0.6 : !!props.corner?.up;

  const fit = (next: number, at: ReturnType<typeof measure>) =>
    clamp(next, MIN_SIZE, Math.max(MIN_SIZE, Math.min(MAX_SIZE, (at.area.width / at.width) * size, (at.area.height / at.height) * size)));

  function resized(next: number, at: ReturnType<typeof measure>): Change {
    const scale = fit(next, at);
    const width = (at.width * scale) / size;
    const height = (at.height * scale) / size;
    // Le coin opposé à la poignée ne bouge pas.
    const x = left ? at.left + at.width - width : at.left;
    const y = up ? at.top + at.height - height : at.top;
    return { size: scale, place: placeAt(x, y, width, height, at.area) };
  }

  function stretch(e: PointerEvent) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const at = measure();
    follow(
      e,
      (dx, dy) => {
        const grow = Math.max((at.width + (left ? -dx : dx)) / at.width, (at.height + (up ? -dy : dy)) / at.height);
        const change = resized(size * grow, at);
        props.onChange(change, false);
        return change;
      },
      end,
    );
  }

  // Au clavier : les flèches déplacent, + et − changent la taille.
  function keys(e: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const zoom = e.key === "+" ? 0.1 : e.key === "-" ? -0.1 : 0;
    if (!step && !zoom) return;
    e.preventDefault();
    const at = measure();
    const now = placeAt(at.left, at.top, at.width, at.height, at.area);
    props.onChange(
      step ? { place: { x: clamp(now.x + step[0] * 0.05), y: clamp(now.y + step[1] * 0.05) } } : resized(size + zoom, at),
      true,
    );
  }

  return (
    <div
      ref={box}
      className={`widget w-${props.id}`}
      style={{
        ...(place && {
          left: `${place.x * 100}%`,
          top: `${place.y * 100}%`,
          bottom: "auto",
          translate: `${-place.x * 100}% ${-place.y * 100}%`,
        }),
        ["--zoom" as string]: size,
      }}
      onPointerDown={grab}
    >
      <div className="widget-body">{props.children}</div>
      <button
        className={`resize ${up ? "up" : "down"} ${left ? "left" : "right"}`}
        aria-label={`${props.label} : flèches pour déplacer, plus et moins pour la taille`}
        title="Tire pour agrandir"
        onPointerDown={stretch}
        onKeyDown={keys}
      />
    </div>
  );
}
