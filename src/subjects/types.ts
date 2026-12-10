import type { Question } from "../quiz/engine";

export type CourseId = "si" | "is2";

export type VideoMeta = { u: number; dur: string; seconds: number };

/** Video de repaso de toda la materia, destacado en la página principal. */
export type Review = {
  title: string;
  blurb: string;
  dur: string;
  /** Id del video en YouTube. */
  youtube: string;
  poster: string;
  chapters: { t: number; label: string; sub: string }[];
};

/** El contenido de un parcial de una materia: unidades, videos, diapositivas, preguntas y claves de almacenamiento. */
export type Subject = {
  /** Único por parcial: si-p1, is2-p2… */
  id: string;
  course: CourseId;
  parcial: number;
  /** Prefijo de las rutas: /si/p1, /is2/p2… */
  base: string;
  /** Nombre de la materia. */
  name: string;
  /** Texto de la burbuja del logo. */
  short: string;
  /** "Week" o "Tema". */
  unit: string;
  /** Abreviatura en los saltos de diapositivas: W1, T1… */
  unitAbbr: string;
  /** "semana" o "tema", en minúscula, para frases. */
  unitWord: string;
  units: number[];
  unitShort: Record<number, string>;
  unitTopic: Record<number, string>;
  videos: VideoMeta[];
  /** Id del video de YouTube de cada unidad. */
  youtube: Record<number, string>;
  slideCount: number;
  /** Primera página de cada unidad en el PDF unificado (página 1 = portada). */
  unitPages: Record<number, number>;
  slideSrc: (p: number) => string;
  thumbSrc: (p: number) => string;
  pdfUrl: string;
  pdfSize: string;
  questions: Question[];
  /** Prefijo de las claves de localStorage. */
  storage: string;
  favicon: string;
  review?: Review;
};

/** Una materia y sus parciales. Un parcial sin contenido todavía (subject: null) aparece como «próximamente». */
export type Course = {
  id: CourseId;
  name: string;
  short: string;
  /** /si o /is2: página para elegir el parcial. */
  base: string;
  favicon: string;
  parts: { n: number; subject: Subject | null }[];
};

export const pad3 = (n: number) => String(n).padStart(3, "0");

export const unitOfPage = (s: Subject, p: number): number => {
  let u = 0;
  for (const x of s.units) if (p >= s.unitPages[x]) u = x;
  return u;
};

export const unitRange = (s: Subject, u: number): [number, number] => {
  const i = s.units.indexOf(u);
  const next = s.units[i + 1];
  return [s.unitPages[u], next === undefined ? s.slideCount : s.unitPages[next] - 1];
};
