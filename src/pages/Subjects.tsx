import { ChevronRight } from "../components/Icons";
import { progressOf } from "../lib/progress";
import { useLinkClick } from "../lib/router";
import { COURSES } from "../subjects";

export default function Subjects() {
  const onLink = useLinkClick();
  return (
    <div className="pick">
      <h1 className="page-h">¿Qué materia repasas?</h1>
      <ul className="pick-list">
        {COURSES.map((c) => {
          const ready = c.parts.filter((p) => p.subject);
          const latest = ready[ready.length - 1]?.subject;
          const p = latest ? progressOf(latest) : null;
          return (
            <li key={c.id} data-subject={c.id}>
              <a href={c.base} onClick={onLink} className="pick-item">
                <span className="pick-bub" aria-hidden="true">{c.short}</span>
                <span className="pick-body">
                  <span className="pick-name">{c.name}</span>
                  <span className="pick-sub">
                    {c.parts.map((x) => `Parcial ${x.n}${x.subject ? "" : " (pronto)"}`).join(" y ")}
                  </span>
                  {latest && p && p.attempts ? (
                    <span className="pick-note">Parcial {latest.parcial}: {p.passed} de {latest.units.length} lecciones aprobadas</span>
                  ) : null}
                </span>
                <ChevronRight className="pick-go" size={18} />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
