import { tr } from "../lang";
import { useState } from "react";

/** Le rond à cocher. Quand une chose est faite : il rebondit et quelques pétales s'envolent. */
export default function Check({ done, title, onToggle }: { done: boolean; title: string; onToggle: () => void }) {
  const [cheer, setCheer] = useState(false);
  return (
    <span className={cheer && done ? "check-wrap cheer" : "check-wrap"}>
      <button
        className="check"
        aria-pressed={done}
        aria-label={tr(done ? "Décocher {x}" : "C’est fait : {x}", { x: title })}
        onClick={() => {
          setCheer(!done);
          onToggle();
        }}
      >
        {done ? "✓" : ""}
      </button>
      {cheer && done && (
        <span className="burst" aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setCheer(false)}>
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={{ rotate: `${i * 45}deg` }} />
          ))}
        </span>
      )}
    </span>
  );
}
