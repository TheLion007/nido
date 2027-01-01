/** La vie du décor : neige, pétales, feuilles, petits papillons ou lucioles. Rien à débloquer, rien à faire. */
const KINDS: Record<string, [kind: string, count: number][]> = {
  ete: [["butterfly", 3], ["firefly", 8]],
  printemps: [["petal", 12], ["butterfly", 3]],
  automne: [["leaf", 11]],
  hiver: [["snow", 34]],
  japonais: [["petal", 16], ["firefly", 6]],
};

/** Toujours la même répartition : rien ne saute quand la page change. */
const spread = (n: number, step: number) => (n * step) % 1;

export default function Ambient({ decor }: { decor: string }) {
  return (
    <div className="ambient" aria-hidden="true">
      {(KINDS[decor] ?? []).flatMap(([kind, count]) =>
        Array.from({ length: count }, (_, n) => (
          <span
            key={decor + kind + n}
            className={`${kind} c${n % 3}`}
            style={{
              left: `${4 + 92 * spread(n + 1, 0.618)}%`,
              // Ce qui tombe traverse tout ; ce qui vole reste près de la prairie.
              top: kind === "butterfly" || kind === "firefly" ? `${30 + 40 * spread(n + 1, 0.382)}%` : undefined,
              animationDelay: `${-40 * spread(n + 1, 0.4142)}s`,
              scale: String(0.7 + 0.6 * spread(n + 1, 0.7321)),
            }}
          />
        )),
      )}
    </div>
  );
}
