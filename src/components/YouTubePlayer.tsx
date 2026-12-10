import { useEffect, useRef, useState } from "react";
import { load, save } from "../lib/storage";

/* API de IFrame de YouTube: solo lo que usamos. */
type YTPlayer = {
  seekTo: (s: number, allowSeekAhead: boolean) => void;
  playVideo: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};
type YTNamespace = { Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer };
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    s.onerror = () => { apiPromise = null; reject(new Error("api")); };
    document.head.appendChild(s);
  });
  return apiPromise;
}

/** Control del reproductor para saltar a un minuto (capítulos) y leer el tiempo actual. */
export type PlayerHandle = { seek: (t: number) => void; time: () => number | null };

/**
 * Video de YouTube con portada propia: el iframe se carga solo al darle play.
 * Recuerda la posición en localStorage (posKey → { posId: segundos }).
 */
export function YouTubePlayer({ id, poster, label, posKey, posId, handle }: {
  id: string; poster: string; label: string; posKey: string; posId: string;
  handle?: React.MutableRefObject<PlayerHandle | null>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingSeek = useRef<number | null>(null);

  const savePos = () => {
    const p = player.current;
    if (!p || typeof p.getCurrentTime !== "function") return;
    const t = p.getCurrentTime(), d = p.getDuration();
    const all = load<Record<string, number>>(posKey, {});
    all[posId] = d && t > d - 10 ? 0 : t;
    save(posKey, all);
  };

  const start = (at?: number) => {
    if (at != null) pendingSeek.current = at;
    setStarted(true);
  };

  useEffect(() => {
    if (handle) handle.current = {
      seek: (t) => {
        const p = player.current;
        if (p && typeof p.seekTo === "function") { p.seekTo(t, true); p.playVideo(); }
        else start(t);
      },
      time: () => {
        const p = player.current;
        return p && typeof p.getCurrentTime === "function" ? p.getCurrentTime() : null;
      },
    };
  });

  useEffect(() => {
    if (!started || !host.current) return;
    let alive = true;
    let timer = 0;
    const el = document.createElement("div");
    host.current.appendChild(el);
    const resume = load<Record<string, number>>(posKey, {})[posId] ?? 0;
    const at = pendingSeek.current ?? (resume > 5 ? resume : 0);
    pendingSeek.current = null;

    loadApi().then((YT) => {
      if (!alive) return;
      player.current = new YT.Player(el, {
        host: "https://www.youtube-nocookie.com",
        videoId: id,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1, start: Math.floor(at), rel: 0, playsinline: 1,
          hl: "es", cc_lang_pref: "es", cc_load_policy: 1,
        },
        events: {
          onReady: () => { timer = window.setInterval(savePos, 4000); },
          onError: () => setError("YouTube no pudo reproducir este video. Recarga la página o ábrelo en YouTube."),
        },
      });
    }).catch(() => setError("No se pudo cargar YouTube. Revisa tu conexión y recarga la página."));

    return () => {
      alive = false;
      window.clearInterval(timer);
      savePos();
      player.current?.destroy();
      player.current = null;
      el.remove();
    };
  }, [started, id, posKey, posId]);

  return (
    <div className="player">
      <div className="yt" ref={host}>
        {!started ? (
          <button type="button" className="yt-cover" onClick={() => start()} aria-label={`Reproducir: ${label}`}>
            <img src={poster} alt="" loading="lazy" decoding="async" />
            <span className="yt-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
            </span>
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="player-error" role="alert">
          {error} <a href={`https://youtu.be/${id}`} target="_blank" rel="noopener noreferrer">Abrir en YouTube</a>
        </p>
      ) : null}
    </div>
  );
}
