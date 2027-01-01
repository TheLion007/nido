import { tr } from "../lang";
import { useEffect, useState } from "react";
import { addFeeling } from "../db/repo";
import { BreathBubble } from "./Breathing";
import Bubbles from "./Bubbles";
import Notice from "./Notice";
import ZenDecor from "./ZenDecor";

export type ZenStep = "breathe" | "play" | "rate";
type Step = ZenStep | "look" | "thanks";

/** Le jardin zen : un chemin tout doux, sans durée. On avance quand on veut, on sort quand on veut. */
export default function Zen({ from = "breathe", onClose }: { from?: ZenStep; onClose: () => void }) {
  const [step, setStep] = useState<Step>(from);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function rate(value: number) {
    await addFeeling(value);
    setStep("thanks");
  }

  return (
    <div className={`zen ${step === "look" ? "clear" : ""} ${step === "play" ? "playing" : ""}`} role="dialog" aria-modal="true" aria-label={tr("Jardin zen")}>
      {step === "play" && <ZenDecor />}
      <button className="soft leave" onClick={onClose}>
        {tr("Revenir à Nido")}
      </button>

      <div className="zen-middle">
        {step === "breathe" && (
          <>
            <h2>{tr("Respirons, si tu veux.")}</h2>
            <BreathBubble />
            <div className="row">
              <button className="primary" onClick={() => setStep("play")}>
                {tr("Passer aux bulles")}
              </button>
              <button className="soft" onClick={() => setStep("look")}>
                {tr("Juste regarder le jardin")}
              </button>
            </div>
          </>
        )}

        {step === "look" && (
          <div className="row look">
            <button className="soft" onClick={() => setStep("play")}>
              {tr("Éclater des bulles")}
            </button>
            <button className="soft" onClick={() => setStep("breathe")}>
              {tr("Respirer")}
            </button>
          </div>
        )}

        {step === "play" && (
          <>
            <h2>{tr("Éclate les bulles, comme tu veux.")}</h2>
            <Bubbles />
            <div className="row">
              <button className="primary" onClick={() => setStep("rate")}>
                {tr("Continuer quand je veux")}
              </button>
              <button className="soft" onClick={() => setStep("breathe")}>
                {tr("Respirer encore")}
              </button>
            </div>
          </>
        )}

        {step === "rate" && (
          <>
            <h2>{tr("Comment tu te sens, là, de 1 à 10 ?")}</h2>
            <p>{tr("Il n’y a pas de bonne réponse.")}</p>
            <div className="row ratings" role="group" aria-label={tr("De 1 à 10")}>
              {Array.from({ length: 10 }, (_, i) => (
                <button key={i} className="soft" onClick={() => rate(i + 1)}>
                  {i + 1}
                </button>
              ))}
            </div>
            <button className="quiet" onClick={() => setStep("thanks")}>
              {tr("Je préfère ne pas noter")}
            </button>
          </>
        )}

        {step === "thanks" && (
          <>
            <h2>{tr("Merci d’avoir pris ce moment.")}</h2>
            <p>{tr("Quoi que tu ressentes, c’est d’accord.")}</p>
            <div className="row">
              <button className="primary" onClick={onClose}>
                {tr("Revenir à Nido")}
              </button>
              <button className="soft" onClick={() => setStep("breathe")}>
                {tr("Rester encore")}
              </button>
            </div>
          </>
        )}
      </div>

      <Notice />
    </div>
  );
}
