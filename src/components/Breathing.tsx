import { tr } from "../lang";
import { useEffect, useState } from "react";

const IN_MS = 4000;
const OUT_MS = 6000;

/** La bulle qui gonfle et dégonfle, avec sa consigne. */
export function BreathBubble() {
  const [inhale, setInhale] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setInhale((v) => !v), inhale ? IN_MS : OUT_MS);
    return () => clearTimeout(id);
  }, [inhale]);

  return (
    <>
      <div className={inhale ? "bubble in" : "bubble out"} />
      <p aria-live="polite">{inhale ? tr("Inspire doucement…") : tr("Expire tranquillement…")}</p>
    </>
  );
}

export default function Breathing({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={tr("Respiration")}>
      <BreathBubble />
      <button className="soft" onClick={onClose} autoFocus>
        {tr("Revenir au jardin")}
      </button>
    </div>
  );
}
