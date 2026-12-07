import { ChevronRight } from "../components/Icons";
import { progressOf } from "../lib/progress";
import { useLinkClick } from "../lib/router";
import { PASS } from "../quiz/engine";
import { bankOf } from "../subjects";
import type { Course as CourseT } from "../subjects/types";

/** Página de la materia: elegir Parcial 1 o Parcial 2. */
export default function Course({ course }: { course: CourseT }) {
  const onLink = useLinkClick();
  return (
    <div className="pick">
      <h1 className="page-h">{course.name}</h1>
      <p className="page-sub">Elige el parcial que vas a repasar.</p>
      <ul className="parts">
        {course.parts.map(({ n, subject: s }) => {
          if (!s) {
            return (
              <li key={n} className="part is-soon">
                <div className="part-in">
                  <h2 className="part-name">Parcial {n}</h2>
                  <p className="part-range">Todavía sin contenido</p>
                  <p className="part-note">Aparecerá aquí en cuanto se agreguen las clases del parcial.</p>
                </div>
              </li>
            );
          }
          const p = progressOf(s);
          const first = s.units[0], last = s.units[s.units.length - 1];
          return (
            <li key={n} className="part">
              <a href={s.base} onClick={onLink} className="part-in">
                <span className="part-top">
                  <span className="part-name">Parcial {n}</span>
                  <ChevronRight className="pick-go" size={18} />
                </span>
                <span className="part-range">{s.unit === "Week" ? "Weeks" : "Temas"} {first} a {last}</span>
                <span className="part-dots" aria-hidden="true">
                  {s.units.map((u) => {
                    const b = p.best[u];
                    return <i key={u} className={b === undefined ? "" : b >= PASS ? "is-pass" : "is-try"}>{u}</i>;
                  })}
                </span>
                <span className="part-note">
                  {p.attempts ? `${p.passed} de ${s.units.length} lecciones aprobadas` : "Sin intentos todavía"}
                </span>
                <span className="part-stats">
                  {bankOf(s).TOTAL_Q} preguntas, {s.videos.length} videos y {s.slideCount} diapositivas
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
