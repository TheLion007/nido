import { tr } from "../lang";
import { FormEvent, useEffect, useState } from "react";
import { getSetting, setSetting } from "../db/repo";

/** Transforme un lien YouTube en adresse du lecteur intégré, ou null s'il n'est pas reconnu. */
export function embedUrl(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  if (host !== "youtube.com" && host !== "youtu.be") return null;
  const list = url.searchParams.get("list");
  const video =
    host === "youtu.be"
      ? url.pathname.slice(1)
      : (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1]);
  const safe = /^[\w-]+$/;
  const base = "https://www.youtube-nocookie.com/embed/";
  if (video && safe.test(video)) return base + video + (list && safe.test(list) ? `?list=${list}` : "");
  if (list && safe.test(list)) return `${base}videoseries?list=${list}`;
  return null;
}

/** Reste monté quand on change de page, pour que la musique continue. */
export default function YouTube({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [link, setLink] = useState("");
  const [src, setSrc] = useState<string | null>(null);
  const [unknown, setUnknown] = useState(false);
  useEffect(() => {
    getSetting("youtube_link").then((v) => v && setLink(v));
  }, []);

  function play(e: FormEvent) {
    e.preventDefault();
    const next = embedUrl(link);
    setUnknown(!next);
    if (!next) return;
    setSrc(next);
    setSetting("youtube_link", link.trim());
  }

  return (
    <aside className={open ? "youtube glass" : "youtube glass hidden"} aria-label={tr("Musique YouTube")}>
      <div className="row between">
        <h3>{tr("Ta musique")}</h3>
        <button className="quiet" onClick={onClose}>
          {tr("Réduire")}
        </button>
      </div>
      <form className="row" onSubmit={play}>
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder={tr("Colle un lien YouTube")}
          aria-label={tr("Lien d’une vidéo ou d’une playlist YouTube")}
        />
        <button className="soft">{tr("Écouter")}</button>
      </form>
      {unknown && <p>{tr("Je ne reconnais pas ce lien. Essaie avec l’adresse d’une vidéo ou d’une playlist.")}</p>}
      {!navigator.onLine && <p>{tr("YouTube a besoin d’internet. Le reste de Nido marche sans.")}</p>}
      {src && (
        <>
          <iframe
            src={src}
            title={tr("Lecteur YouTube")}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
          <button className="quiet" onClick={() => setSrc(null)}>
            {tr("Arrêter la musique")}
          </button>
        </>
      )}
    </aside>
  );
}
