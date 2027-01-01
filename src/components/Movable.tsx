import { tr } from "../lang";
import { KeyboardEvent, PointerEvent, ReactNode, useRef } from "react";
import { Place, Size } from "../prefs";

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

export interface Change {
  place?: Place;
  size?: Size;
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
 * Un widget qu’on attrape pour le poser où on veut, et qu’on étire en largeur, en hauteur ou par son coin.
 * Sans place choisie, il reste à celle prévue par la feuille de style.
 */
export default function Movable(props: {
  id: string;
  label: string;
  place?: Place;
  size?: Size;
  /** Côté de la poignée tant que le widget n’a pas encore été déplacé. */
  corner?: { left?: boolean; up?: boolean };
  onChange: (change: Change, done: boolean) => void;
  children: ReactNode;
}) {
  const { place, size } = props;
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

  // Les limites : jamais plus petit que son contenu, jamais plus grand que la fenêtre.
  function limits(at: ReturnType<typeof measure>) {
    const body = box.current!.firstElementChild as HTMLElement;
    const kept = body.style.getPropertyValue("--h");
    body.style.setProperty("--h", "0px");
    const minH = Math.max(70, body.getBoundingClientRect().height);
    if (kept) body.style.setProperty("--h", kept);
    else body.style.removeProperty("--h");
    const minW = parseFloat(getComputedStyle(body).minWidth) || 160;
    return { minW, minH, maxW: at.area.width, maxH: at.area.height };
  }

  function resized(w: number | null, h: number | null, at: ReturnType<typeof measure>, lim: ReturnType<typeof limits>): Change {
    const next: Size = { ...size };
    if (w !== null) next.w = Math.round(clamp(w, lim.minW, lim.maxW));
    if (h !== null) next.h = Math.round(clamp(h, lim.minH, lim.maxH));
    // On applique tout de suite pour connaître la vraie taille : plus large, un widget peut devenir moins haut.
    const body = box.current!.firstElementChild as HTMLElement;
    if (next.w) body.style.setProperty("--w", `${next.w}px`);
    if (next.h) body.style.setProperty("--h", `${next.h}px`);
    const { width, height } = body.getBoundingClientRect();
    // Le côté opposé à la poignée ne bouge pas.
    const x = left ? at.left + at.width - width : at.left;
    const y = up ? at.top + at.height - height : at.top;
    return { size: next, place: placeAt(x, y, width, height, at.area) };
  }

  const stretch = (wide: boolean, tall: boolean) => (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const at = measure();
    const lim = limits(at);
    follow(
      e,
      (dx, dy) => {
        const change = resized(
          wide ? at.width + (left ? -dx : dx) : null,
          tall ? at.height + (up ? -dy : dy) : null,
          at,
          lim,
        );
        props.onChange(change, false);
        return change;
      },
      end,
    );
  };

  // Au clavier : les flèches déplacent ; avec Maj, elles changent la largeur et la hauteur.
  function keys(e: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = measure();
    const now = placeAt(at.left, at.top, at.width, at.height, at.area);
    props.onChange(
      e.shiftKey
        ? resized(step[0] ? at.width + step[0] * 20 : null, step[1] ? at.height + step[1] * 20 : null, at, limits(at))
        : { place: { x: clamp(now.x + step[0] * 0.05), y: clamp(now.y + step[1] * 0.05) } },
      true,
    );
  }

  const across = left ? "left" : "right";
  const along = up ? "up" : "down";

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
      }}
      onPointerDown={grab}
    >
      <div
        className="widget-body"
        style={{
          ...(size?.w && { ["--w" as string]: `${size.w}px` }),
          ...(size?.h && { ["--h" as string]: `${size.h}px` }),
        }}
      >
        {props.children}
      </div>
      <div className={`resize side ${across}`} title={tr("Tire pour élargir")} onPointerDown={stretch(true, false)} />
      <div className={`resize end ${along}`} title={tr("Tire pour allonger")} onPointerDown={stretch(false, true)} />
      <button
        className={`resize corner ${along} ${across}`}
        aria-label={tr("{x} : flèches pour déplacer, Maj et flèches pour la taille", { x: props.label })}
        title={tr("Tire pour changer la taille")}
        onPointerDown={stretch(true, true)}
        onKeyDown={keys}
      />
    </div>
  );
}
