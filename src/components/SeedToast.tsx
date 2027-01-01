import { tr } from "../lang";
import { useEffect, useState } from "react";

/** Une petite graine s'envole quand une tâche t'en donne une. */
export default function SeedToast() {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let timer = 0;
    const show = () => {
      setShown((n) => n + 1);
      clearTimeout(timer);
      timer = window.setTimeout(() => setShown(0), 2600);
    };
    window.addEventListener("nido:graine", show);
    return () => {
      window.removeEventListener("nido:graine", show);
      clearTimeout(timer);
    };
  }, []);
  return shown ? (
    <p key={shown} className="seed-toast glass" role="status">
      <span aria-hidden="true">🌱</span>{" "}{tr("Une graine pour ton jardin")}
    </p>
  ) : null;
}
