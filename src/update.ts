import { version } from "../package.json";

export const VERSION = version;

export type Check = { state: "latest" } | { state: "newer"; version: string } | { state: "none" } | { state: "offline" };

const numbers = (v: string) => v.replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);

export function isNewer(candidate: string, current: string): boolean {
  const a = numbers(candidate);
  const b = numbers(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return false;
}

/** Demande à GitHub le numéro de la dernière version. Rien de toi n'est envoyé. */
export async function checkForUpdate(): Promise<Check> {
  try {
    const answer = await fetch("https://api.github.com/repos/TheLion007/nido/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(10_000),
    });
    // Pas encore de version publiée (ou dépôt encore privé).
    if (answer.status === 404) return { state: "none" };
    if (!answer.ok) return { state: "offline" };
    const { tag_name } = (await answer.json()) as { tag_name: string };
    return isNewer(tag_name, VERSION) ? { state: "newer", version: tag_name.replace(/^v/i, "") } : { state: "latest" };
  } catch {
    return { state: "offline" };
  }
}
