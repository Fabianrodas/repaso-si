import { useEffect, useRef, useState } from "react";
import type { Review } from "../subjects/types";
import { YouTubePlayer, type PlayerHandle } from "./YouTubePlayer";

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** Video de repaso de toda la materia, con capítulos que saltan al minuto de cada parte. */
export function ReviewBlock({ r, storage }: { r: Review; storage: string }) {
  const player = useRef<PlayerHandle | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(-1);

  useEffect(() => {
    const id = window.setInterval(() => {
      const t = player.current?.time();
      if (t == null) return;
      let i = -1;
      r.chapters.forEach((c, k) => { if (t >= c.t - 0.5) i = k; });
      setCur(i);
    }, 1000);
    return () => window.clearInterval(id);
  }, [r]);

  const jump = (t: number) => {
    player.current?.seek(t);
    if (window.matchMedia("(max-width: 900px)").matches) box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section className="review-final" aria-labelledby="rf-title">
      <div className="rf-player" ref={box}>
        <YouTubePlayer id={r.youtube} poster={r.poster} label={r.title} posKey={`${storage}-review-position-v1`} posId="final" handle={player} />
      </div>
      <div className="rf-info">
        <h2 id="rf-title" className="rf-title">{r.title}</h2>
        <p className="rf-blurb">{r.blurb} <span className="rf-dur">{r.dur} min.</span></p>
        <ol className="rf-chapters" aria-label="Capítulos">
          {r.chapters.map((c, i) => (
            <li key={c.t}>
              <button type="button" className="rf-ch" aria-current={i === cur ? "true" : undefined} onClick={() => jump(c.t)}>
                <span className="rf-n" aria-hidden="true">{i + 1}</span>
                <span className="rf-l"><b>{c.label}</b>{c.sub ? <small>{c.sub}</small> : null}</span>
                <span className="rf-t">{mmss(c.t)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
