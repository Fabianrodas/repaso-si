import { createContext, useContext } from "react";
import { makeBank, type Bank } from "../quiz/engine";
import { IS2_P1 } from "./is2";
import { IS2_P2 } from "./is2-p2";
import { SI_P1 } from "./si";
import { SI_P2 } from "./si-p2";
import type { Course, Subject } from "./types";

export const SITE = {
  title: "Repaso UEES",
  author: "Fabián Rodas",
  github: "https://github.com/Fabianrodas",
  githubLabel: "github.com/Fabianrodas",
};

/** Para agregar el Parcial 2 de una materia: crear su archivo (como si.ts) y ponerlo en subject. */
export const COURSES: Course[] = [
  { id: "si", name: "Sistemas Inteligentes", short: "SI", base: "/si", favicon: "/favicon.svg", parts: [{ n: 1, subject: SI_P1 }, { n: 2, subject: SI_P2 }] },
  { id: "is2", name: "Ingeniería de Software II", short: "IS2", base: "/is2", favicon: "/favicon-is2.svg", parts: [{ n: 1, subject: IS2_P1 }, { n: 2, subject: IS2_P2 }] },
];

export const SUBJECTS: Subject[] = COURSES.flatMap((c) => c.parts.flatMap((p) => (p.subject ? [p.subject] : [])));

const banks = new Map<string, Bank>();
export const bankOf = (s: Subject) => {
  let b = banks.get(s.id);
  if (!b) { b = makeBank(s.questions); banks.set(s.id, b); }
  return b;
};

export type Place = { course: Course | null; subject: Subject | null; sub: string };

/** /si → página de la materia; /si/p1/videos → { subject: SI_P1, sub: "/videos" }. */
export function splitPath(path: string): Place {
  for (const c of COURSES) {
    if (path === c.base) return { course: c, subject: null, sub: "/" };
    if (!path.startsWith(c.base + "/")) continue;
    const rest = path.slice(c.base.length);
    const m = rest.match(/^\/p(\d+)(\/.*)?$/);
    if (m) {
      const part = c.parts.find((p) => p.n === Number(m[1]));
      if (part?.subject) return { course: c, subject: part.subject, sub: m[2] || "/" };
      if (part && !m[2]) return { course: c, subject: null, sub: "/" };
    }
    return { course: c, subject: null, sub: rest };
  }
  return { course: null, subject: null, sub: path };
}

// Rutas de versiones anteriores: /quiz (solo SI) y /si/videos (antes de los parciales) llevan al Parcial 1.
const LEGACY = new Set(["/quiz", "/resultados", "/videos", "/diapositivas"]);
export function legacyTarget(path: string): string | null {
  if (LEGACY.has(path)) return `/si/p1${path}`;
  const { course, subject, sub } = splitPath(path);
  if (course && !subject && LEGACY.has(sub)) return `${course.base}/p1${sub}`;
  const m = path.match(/^\/(si|is2)\/p(\d+)$/);
  if (course && !subject && m) return course.base; // parcial que todavía no existe
  return null;
}

export const courseOf = (s: Subject) => COURSES.find((c) => c.id === s.course)!;

export const SubjectCtx = createContext<Subject>(SI_P1);
export function useSubject() {
  const s = useContext(SubjectCtx);
  return { s, bank: bankOf(s), href: (p: string) => (p === "/" ? s.base : s.base + p) };
}
