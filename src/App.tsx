import UpdateNotice from "./components/UpdateNotice";
import { tr } from "./lang";
import { invoke } from "@tauri-apps/api/core";
import { useCallback, useEffect, useState } from "react";
import Breathing from "./components/Breathing";
import Menu, { Page } from "./components/Menu";
import YouTube from "./components/YouTube";
import SeedToast from "./components/SeedToast";
import { isLow } from "./components/Mood";
import Zen, { ZenStep } from "./components/Zen";
import Scene from "./garden/Scene";
import { useGarden } from "./garden/useGarden";
import { closeForgottenSessions, getSetting, Mood, setSetting, stopSessions, todayMood } from "./db/repo";
import Agenda from "./pages/Agenda";
import Daily from "./pages/Daily";
import GardenPage from "./pages/GardenPage";
import Help from "./pages/Help";
import Report from "./pages/Report";
import Settings from "./pages/Settings";
import TasksPage from "./pages/TasksPage";
import Today from "./pages/Today";
import { loadStyle } from "./prefs";

export default function App() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState("");
  const [page, setPage] = useState<Page>("aujourdhui");
  const [motion, setMotion] = useState(true);
  const [breathing, setBreathing] = useState(false);
  const [music, setMusic] = useState(false);
  const garden = useGarden(ready);
  const closeBreathing = useCallback(() => setBreathing(false), []);
  const [zen, setZen] = useState<ZenStep | null>(null);
  const closeZen = useCallback(() => setZen(null), []);
  const [mood, setMood] = useState<Mood | null>(null);
  const help = isLow(mood);
  // Le lendemain, ou si tu changes d'humeur, l'Aide se range toute seule.
  const shown = page === "aide" && !help ? "aujourdhui" : page;

  useEffect(() => {
    if (!ready) return;
    const reread = () => void todayMood().then(setMood);
    reread();
    window.addEventListener("focus", reread);
    return () => window.removeEventListener("focus", reread);
  }, [ready]);

  useEffect(() => {
    (async () => {
      await closeForgottenSessions();
      const saved = await getSetting("motion");
      setMotion(saved ? saved === "on" : !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      setReady(true);
    })().catch((e) => {
      console.error(e);
      setFailed(String(e));
    });
    const onLeave = () => void stopSessions();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, []);

  useEffect(() => {
    if (ready) loadStyle();
  }, [ready]);
  useEffect(() => {
    document.documentElement.classList.toggle("still", !motion);
  }, [motion]);

  return (
    <>
      <Scene garden={garden} />
      {failed &&
        (failed.includes("dossier introuvable") ? (
          <div className="notice glass">
            <p>{tr("Je ne trouve plus le dossier de tes données. Une clé ou un disque débranché ?")}</p>
            <p className="path">{failed.replace(/^.*?introuvable : /, "")}</p>
            <div className="row">
              <button className="primary" onClick={() => window.location.reload()}>{tr("Réessayer")}</button>
              <button
                className="soft"
                onClick={async () => invoke("data_use", { folder: (await invoke<{ path: string }>("data_usual")).path })}
              >
                {tr("Revenir au dossier habituel")}
              </button>
            </div>
          </div>
        ) : (
          <p className="notice glass">{tr("Nido n’arrive pas à ouvrir ses données. Ferme puis relance l’appli.")}</p>
        ))}
      {ready && (
        <div className={zen ? "layout away" : "layout"}>
          {/* Jamais dans le jardin zen, ni sur la page du journal. */}
          {!zen && shown !== "aide" && <UpdateNotice />}
          <Menu
            page={shown}
            onPage={setPage}
            help={help}
            seeds={garden.seeds}
            onZen={() => setZen("breathe")}
            motion={motion}
            onMotion={(on) => {
              setMotion(on);
              setSetting("motion", on ? "on" : "off");
            }}
          />
          <main>
            {shown === "aujourdhui" ? (
              <Today
                mood={mood}
                onMood={setMood}
                onBreathe={() => setBreathing(true)}
                onHelp={() => setPage("aide")}
                onYouTube={() => setMusic(true)}
              />
            ) : shown === "aide" ? (
              <Help onBreathe={() => setBreathing(true)} onZen={setZen} />
            ) : shown === "taches" ? (
              <TasksPage />
            ) : shown === "agenda" ? (
              <Agenda />
            ) : shown === "jardin" ? (
              <GardenPage garden={garden} />
            ) : shown === "quotidien" ? (
              <Daily />
            ) : shown === "parametres" ? (
              <Settings />
            ) : (
              <Report />
            )}
          </main>
          <YouTube open={music} onClose={() => setMusic(false)} />
        </div>
      )}
      <SeedToast />
      {breathing && <Breathing onClose={closeBreathing} />}
      {zen && <Zen from={zen} onClose={closeZen} />}
    </>
  );
}
