import { tr } from "../lang";
import { useEffect, useState } from "react";
import { addWater, waterCount } from "../db/repo";

const CLICKS_PER_GLASS = 4;

export default function Water({ onDrink }: { onDrink?: () => void }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    waterCount().then(setCount);
  }, []);

  // Le verre se remplit gorgée après gorgée, puis un nouveau commence.
  const level = count === 0 ? 0 : ((count - 1) % CLICKS_PER_GLASS) + 1;
  const empty = 100 - (level / CLICKS_PER_GLASS) * 100;

  return (
    <section className="water glass">
      <div className="glass-picture" aria-hidden="true">
        <img className="empty" src="/images/verre.png" alt="" />
        <img className="full" src="/images/verre.png" alt="" style={{ clipPath: `inset(${empty}% 0 0 0)` }} />
      </div>
      <div>
        <h3>{tr("Un verre d’eau")}</h3>
        <p>{level === CLICKS_PER_GLASS ? tr("Un verre plein, c’est chouette.") : tr("Tu peux boire quand tu veux.")}</p>
        <button className="primary" onClick={() => addWater().then(waterCount).then(setCount).then(onDrink)}>
          {tr("J’ai bu un verre 💧")}
        </button>
      </div>
    </section>
  );
}
