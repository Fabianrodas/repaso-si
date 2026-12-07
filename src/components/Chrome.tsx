import { courseOf, SITE } from "../subjects";
import type { Course, Subject } from "../subjects/types";
import { useLinkClick } from "../lib/router";
import { useTheme } from "../lib/theme";
import { GitHub, Moon, Sun } from "./Icons";

const NAV = [
  { p: "/", label: "Practicar", match: (p: string) => p === "/" || p === "/quiz" || p === "/resultados" },
  { p: "/videos", label: "Videos", match: (p: string) => p.startsWith("/videos") },
  { p: "/diapositivas", label: "Diapositivas", short: "Diapos", match: (p: string) => p.startsWith("/diapositivas") },
];

/** Migas: Repaso UEES / Materia / Parcial. Cada nivel lleva a su página. */
export function Header({ course, subject, sub }: { course: Course | null; subject: Subject | null; sub: string }) {
  const onLink = useLinkClick();
  const { theme, toggle } = useTheme();
  const c = subject ? courseOf(subject) : course;
  return (
    <header className="top">
      <div className="wrap top-row">
        <nav className="crumbs" aria-label="Ubicación">
          <a href="/" onClick={onLink} className="crumb-home" aria-current={!c ? "page" : undefined}>
            <span className="logo" aria-hidden="true" />
            <span className="crumb-site">{SITE.title}</span>
          </a>
          {c ? (
            <>
              <span className="crumb-sep" aria-hidden="true">/</span>
              <a href={c.base} onClick={onLink} aria-current={!subject ? "page" : undefined}>
                <span className="crumb-long">{c.name}</span><span className="crumb-short">{c.short}</span>
              </a>
            </>
          ) : null}
          {subject ? (
            <>
              <span className="crumb-sep" aria-hidden="true">/</span>
              <a href={subject.base} onClick={onLink} aria-current={sub === "/" ? "page" : undefined}>
                <span className="crumb-long">Parcial {subject.parcial}</span><span className="crumb-short">P{subject.parcial}</span>
              </a>
            </>
          ) : null}
        </nav>
        {subject ? (
          <nav className="nav" aria-label="Secciones">
            {NAV.map((n) => (
              <a key={n.p} href={n.p === "/" ? subject.base : subject.base + n.p} onClick={onLink} aria-current={n.match(sub) ? "page" : undefined}>
                {"short" in n ? <><span className="nl-long">{n.label}</span><span className="nl-short" aria-hidden="true">{n.short}</span></> : n.label}
              </a>
            ))}
          </nav>
        ) : null}
        <button type="button" className="theme" onClick={toggle} aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}>
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-row">
        <p>Hecho por {SITE.author}</p>
        <a href={SITE.github} target="_blank" rel="noopener noreferrer"><GitHub size={15} /> {SITE.githubLabel}</a>
      </div>
    </footer>
  );
}
