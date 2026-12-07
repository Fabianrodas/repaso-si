import { lazy, Suspense, useEffect } from "react";
import { Footer, Header } from "./components/Chrome";
import { navigate, useRoute } from "./lib/router";
import Course from "./pages/Course";
import Home from "./pages/Home";
import Runner from "./pages/Runner";
import Results from "./pages/Results";
import NotFound from "./pages/NotFound";
import Subjects from "./pages/Subjects";
import { QuizProvider } from "./quiz/QuizContext";
import { legacyTarget, SITE, splitPath, SubjectCtx } from "./subjects";

const Videos = lazy(() => import("./pages/Videos"));
const Slides = lazy(() => import("./pages/Slides"));

const TITLES: Record<string, string> = {
  "/": "Practicar",
  "/quiz": "Quiz en curso",
  "/resultados": "Resultados",
  "/videos": "Videos",
  "/diapositivas": "Diapositivas",
};

export default function App() {
  const { path, query } = useRoute();
  const { course, subject, sub } = splitPath(path);
  const legacy = legacyTarget(path);

  useEffect(() => {
    if (legacy) navigate(`${legacy}${window.location.search}`, { replace: true });
  }, [legacy]);

  useEffect(() => {
    const root = document.documentElement;
    if (course) root.setAttribute("data-subject", course.id);
    else root.removeAttribute("data-subject");
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon) icon.href = course?.favicon ?? "/favicon.svg";
    document.title = subject
      ? `${TITLES[sub] ?? "Página no encontrada"} | ${subject.name}, Parcial ${subject.parcial}`
      : course && sub === "/" ? `${course.name} | ${SITE.title}`
      : path === "/" ? `${SITE.title} | Sistemas Inteligentes e Ingeniería de Software II` : `Página no encontrada | ${SITE.title}`;
  }, [course, subject, sub, path]);

  if (legacy) return null;

  let page: React.ReactNode;
  if (!subject) page = course && sub === "/" ? <Course course={course} /> : path === "/" ? <Subjects /> : <NotFound />;
  else {
    switch (sub) {
      case "/": page = <Home />; break;
      case "/quiz": page = <Runner />; break;
      case "/resultados": page = <Results />; break;
      case "/videos": page = <Videos query={query} />; break;
      case "/diapositivas": page = <Slides query={query} />; break;
      default: page = <NotFound />;
    }
  }

  const body = (
    <>
      <a href="#main" className="skip-link">Saltar al contenido</a>
      <Header course={subject ? null : course} subject={subject} sub={sub} />
      <main id="main" className={`wrap main ${subject && sub !== "/" ? "is-wide" : ""}`} tabIndex={-1}>
        <Suspense fallback={<div className="loading" role="status">Cargando</div>}>{page}</Suspense>
      </main>
      <Footer />
    </>
  );

  if (!subject) return body;
  return (
    <SubjectCtx.Provider value={subject}>
      <QuizProvider key={subject.id} subject={subject}>{body}</QuizProvider>
    </SubjectCtx.Provider>
  );
}
