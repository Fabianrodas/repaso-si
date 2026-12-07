import { load } from "./storage";
import { PASS } from "../quiz/engine";
import type { HistoryEntry } from "../quiz/QuizContext";
import type { Subject } from "../subjects/types";

/** Mejor nota por lección y cuántas están aprobadas, leído del historial guardado de ese parcial. */
export function progressOf(s: Subject) {
  const h = load<HistoryEntry[]>(`${s.storage}-quiz-history-v3`, []);
  const hist = Array.isArray(h) ? h : [];
  const best: Record<number, number> = {};
  for (const e of hist) if (e.mode === "lesson" && e.week && s.units.includes(e.week)) best[e.week] = Math.max(best[e.week] ?? 0, e.score);
  return { best, passed: Object.values(best).filter((v) => v >= PASS).length, attempts: hist.length };
}
