import { useState } from "react";
import { ArrowRight, Play, Slides } from "../components/Icons";
import { Modal } from "../components/Modal";
import { ReviewBlock } from "../components/Review";
import { Bubble } from "../components/Sheet";
import { navigate, useLinkClick } from "../lib/router";
import { useSubject } from "../subjects";
import { useQuiz, type StartKind } from "../quiz/QuizContext";
import { fmt1, fmtTime, isAnswered, PASS, RANDOM_N } from "../quiz/engine";

export default function Home() {
  const { start, stored, resume, discard, options, setOptions, history, best } = useQuiz();
  const [pending, setPending] = useState<StartKind | null>(null);
  const onLink = useLinkClick();
  const { s, bank, href } = useSubject();
  const { QMAP, TOTAL_Q } = bank;
  const lessonN = bank.weekIds(s.units[0]).length;
  const allSame = s.units.every((u) => bank.weekIds(u).length === lessonN);

  const answered = stored ? stored.ids.filter((id) => isAnswered(QMAP[id], stored.answers[id])).length : 0;
  const begin = (k: StartKind) => { start(k); navigate(href("/quiz")); };
  const go = (k: StartKind) => (stored && answered > 0 ? setPending(k) : begin(k));

  const first = s.units[0], lastU = s.units[s.units.length - 1];
  const unitLink = s.unitWord === "tema" ? "del Tema" : "de la Week";

  return (
    <div className="home">
      <div className="home-head">
        <div>
          <h1 className="page-h">Parcial {s.parcial}</h1>
          <p className="page-sub">{s.name}, {s.unit === "Week" ? "Weeks" : "temas"} {first} a {lastU}</p>
        </div>
        <label className="switch">
          <input type="checkbox" checked={options.instant} onChange={(e) => setOptions({ ...options, instant: e.target.checked })} />
          <span className="switch-ui" aria-hidden="true" />
          <span>Ver la respuesta al contestar</span>
        </label>
      </div>

      {stored ? (
        <div className="resume" role="region" aria-label="Intento sin terminar">
          <p><b>{stored.label}</b> quedó a medias: {answered} de {stored.ids.length} respondidas en {fmtTime(stored.elapsed)}.</p>
          <div className="row">
            <button type="button" className="btn quiet" onClick={discard}>Descartar</button>
            <button type="button" className="btn primary" onClick={() => { resume(); navigate(href("/quiz")); }}>Continuar</button>
          </div>
          <div className="resume-meter" aria-hidden="true"><i style={{ width: `${(answered / stored.ids.length) * 100}%` }} /></div>
        </div>
      ) : null}

      {s.review ? <ReviewBlock r={s.review} storage={s.storage} /> : null}

      <section className="block" aria-labelledby="lessons-title">
        <h2 id="lessons-title" className="block-h">Lecciones {allSame ? <span>{lessonN} preguntas cada una</span> : null}</h2>
        <ol className="lessons">
          {s.units.map((w) => {
            const b = best[w];
            return (
              <li key={w} className="lesson">
                <button type="button" className="lesson-go" onClick={() => go({ mode: "lesson", week: w })}
                  aria-label={`Lección ${s.unit} ${w}: ${s.unitShort[w]}${b !== undefined ? `, mejor nota ${fmt1(b)}` : ""}`}>
                  <Bubble filled={b !== undefined && b >= PASS}>{w}</Bubble>
                  <span className="lesson-t">
                    <b>{s.unitShort[w]}</b>
                    <small>{s.unitTopic[w]}</small>
                  </span>
                  <span className={`lesson-score ${b === undefined ? "" : b >= PASS ? "is-pass" : "is-fail"}`} aria-hidden="true">
                    {b !== undefined ? fmt1(b) : ""}
                  </span>
                </button>
                <a className="lesson-link" href={href(`/videos?w=${w}`)} onClick={onLink} aria-label={`Video ${unitLink} ${w}`} title="Video"><Play size={13} /></a>
                <a className="lesson-link" href={href(`/diapositivas?p=${s.unitPages[w]}`)} onClick={onLink} aria-label={`Diapositivas ${unitLink} ${w}`} title="Diapositivas"><Slides size={16} /></a>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="home-bottom">
        <section className="block" aria-labelledby="free-title">
          <h2 id="free-title" className="block-h">Práctica libre</h2>
          <div className="free">
            <button type="button" className="free-go" onClick={() => go({ mode: "random" })}>
              <span className="free-n">{RANDOM_N}</span>
              <span className="free-t"><b>Preguntas al azar</b><small>de {s.unitWord === "tema" ? "todos los temas" : "todas las semanas"}</small></span>
              <ArrowRight className="free-arrow" size={18} />
            </button>
            <button type="button" className="free-go" onClick={() => go({ mode: "bank" })}>
              <span className="free-n">{TOTAL_Q}</span>
              <span className="free-t"><b>Banco completo</b><small>todas las preguntas del parcial</small></span>
              <ArrowRight className="free-arrow" size={18} />
            </button>
          </div>
        </section>
        <section className="block recent" aria-labelledby="recent-title">
          <h2 id="recent-title" className="block-h">Últimos intentos</h2>
          {history.length ? (
            <ul>
              {history.slice(0, 5).map((h) => (
                <li key={h.id + h.date}>
                  <span className="recent-name">{h.label}</span>
                  <span className="recent-date">{new Date(h.date).toLocaleDateString("es-EC", { day: "numeric", month: "short" })}</span>
                  <span className={`recent-score ${h.score >= PASS ? "is-pass" : "is-fail"}`}>{fmt1(h.score)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="recent-empty">Cuando termines un quiz, tu nota aparece aquí.</p>
          )}
        </section>
      </div>

      {pending ? (
        <Modal title="Tienes un intento sin terminar" onClose={() => setPending(null)}
          actions={[
            { label: "Continuar el anterior", onClick: () => { setPending(null); resume(); navigate(href("/quiz")); } },
            { label: "Empezar uno nuevo", primary: true, onClick: () => { const k = pending; setPending(null); begin(k); } },
          ]}>
          {stored?.label}: llevas {answered} de {stored?.ids.length}. Si empiezas otro, se pierde ese avance.
        </Modal>
      ) : null}
    </div>
  );
}
