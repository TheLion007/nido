/**
 * Les mises à jour. Nido regarde seul s'il y a du nouveau (réglable), mais ne télécharge
 * et n'installe que sur un clic. Rien de toi n'est envoyé.
 */
import { invoke } from "@tauri-apps/api/core";
import { relaunch } from "@tauri-apps/plugin-process";
import { check, Update } from "@tauri-apps/plugin-updater";
import { useSyncExternalStore } from "react";
import { version } from "../package.json";
import { inTauri } from "./db";
import { makeBackup } from "./db/backup";

export const VERSION = version;

const FIRST_CHECK_MS = 15_000;
const CHECK_EVERY_MS = 4 * 60 * 60 * 1000;
const AUTO_KEY = "nido-maj-auto";

/** Ni en développement ni dans un navigateur : il n'y a rien à mettre à jour. */
export const canUpdate = inTauri && !import.meta.env.DEV;

export type Problem = "offline" | "not_found" | "interrupted" | "corrupt" | "backup" | "failed";

export interface UpdateState {
  status: "idle" | "checking" | "uptodate" | "available" | "downloading" | "ready" | "installing" | "error";
  latest: string | null;
  /** De 0 à 1, pour la barre. */
  progress: number;
  problem: Problem | null;
  auto: boolean;
  /** La version dont l'avis a été remis à plus tard, jusqu'au prochain lancement. */
  later: string | null;
}

let state: UpdateState = {
  status: "idle",
  latest: null,
  progress: 0,
  problem: null,
  auto: localStorage.getItem(AUTO_KEY) !== "non",
  later: null,
};
let found: Update | null = null;
const listeners = new Set<() => void>();

function set(patch: Partial<UpdateState>) {
  state = { ...state, ...patch };
  listeners.forEach((tell) => tell());
}

export const useUpdates = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    () => state,
  );

/** Ce qui n'a pas marché, ramené à quelques cas qu'on sait dire simplement. */
export function problemOf(error: unknown, during: "check" | "download" | "install"): Problem {
  const text = String(error);
  if (/signature|minisign|verif|public key|base64/i.test(text)) return "corrupt";
  if (/valid release JSON|platforms? .*not found|fallback platforms|404/i.test(text)) return "not_found";
  if (/sending request|dns|connect|timed? ?out|network|decoding response|body/i.test(text))
    return during === "download" ? "interrupted" : "offline";
  // Regarder n’installe rien : si ça rate, c’est juste « impossible de vérifier ».
  return during === "download" ? "interrupted" : during === "check" ? "offline" : "failed";
}

export async function lookForUpdate() {
  // Un téléchargement en cours ou terminé ne s'interrompt pas pour regarder à nouveau.
  if (!canUpdate || ["checking", "downloading", "ready", "installing"].includes(state.status)) return;
  set({ status: "checking", problem: null });
  try {
    found = await check({ timeout: 20_000 });
    set(found ? { status: "available", latest: found.version } : { status: "uptodate", latest: null });
  } catch (error) {
    console.error(error);
    set({ status: "error", problem: problemOf(error, "check") });
  }
}

export async function download() {
  if (!found || state.status !== "available") return;
  set({ status: "downloading", progress: 0, problem: null });
  let total = 0;
  let got = 0;
  try {
    await found.download((event) => {
      if (event.event === "Started") total = event.data.contentLength ?? 0;
      if (event.event === "Progress") {
        got += event.data.chunkLength;
        if (total) set({ progress: Math.min(1, got / total) });
      }
    });
    set({ status: "ready", progress: 1 });
  } catch (error) {
    console.error(error);
    // La mise à jour reste proposée : on pourra réessayer.
    set({ status: "available", problem: problemOf(error, "download") });
  }
}

export async function install() {
  if (!found || state.status !== "ready") return;
  set({ status: "installing", problem: null });
  try {
    // D'abord une copie de secours. Sans elle, on n'installe pas.
    await invoke("backup_write", { contents: JSON.stringify(await makeBackup()), update: true });
  } catch (error) {
    console.error(error);
    return set({ status: "ready", problem: "backup" });
  }
  try {
    // Sous Windows, Nido se ferme ici et l'installateur le rouvre.
    await found.install();
    await relaunch();
  } catch (error) {
    console.error(error);
    set({ status: "ready", problem: problemOf(error, "install") });
  }
}

export const remindLater = () => set({ later: state.latest });

let first = 0;
let every = 0;

function schedule() {
  clearTimeout(first);
  clearInterval(every);
  if (!canUpdate || !state.auto) return;
  first = window.setTimeout(lookForUpdate, FIRST_CHECK_MS);
  every = window.setInterval(lookForUpdate, CHECK_EVERY_MS);
}

export function setAuto(auto: boolean) {
  localStorage.setItem(AUTO_KEY, auto ? "oui" : "non");
  set({ auto });
  schedule();
}

schedule();
