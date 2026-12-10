# Repaso UEES · Sistemas Inteligentes e Ingeniería de Software II

App web para repasar dos materias. La página de inicio (`/`) deja elegir la materia y, dentro de ella (`/si`, `/is2`), el parcial:

| Materia | Parcial 1 | Unidades | Preguntas | Videos | Diapositivas | Parcial 2 |
| --- | --- | --- | --- | --- | --- | --- |
| Sistemas Inteligentes | `/si/p1` | Weeks 1 a 7 | 140 | 7 | 273 | `/si/p2`: Weeks 9 a 15, 141 preguntas, 7 videos, 286 diapositivas |
| Ingeniería de Software II | `/is2/p1` | Temas 1 a 8 | 160 | 8 | 289 | `/is2/p2`: Temas 9 a 14, 120 preguntas, 6 videos, 223 diapositivas |

Para agregar el Parcial 2 de una materia: crear su configuración (como `src/subjects/si.ts`, con `id: "si-p2"`, `parcial: 2`, `base: "/si/p2"` y su propio `storage`, por ejemplo `"si-p2"`) y ponerla en `subject` de ese parcial en `COURSES` (`src/subjects/index.ts`). Mientras sea `null`, el parcial aparece como «Todavía sin contenido».

En cada parcial:

- **Practicar**: lección de 20 preguntas por unidad, 20 preguntas al azar o el banco completo. Cada pregunta vale de 2 a 5 puntos y la nota final es sobre 100 (se aprueba con 70). Al terminar puedes repasar solo las falladas.
- **Videos**: un video narrado por unidad, alojado en YouTube (ids en `youtube` de cada `src/subjects/*.ts`). El iframe se carga solo al darle play.
- **Diapositivas**: el PDF unificado (con ejemplos y ejercicios resueltos extra) y su descarga.

En cada materia, la página principal tiene además el **Repaso final**: un video de ~40 minutos con los conceptos más importantes y capítulos que saltan a cada parte (`review` en `src/subjects/si.ts` e `is2.ts`; videos en YouTube; portadas en `public/media/review/`).

Las rutas antiguas redirigen al Parcial 1: `/quiz`, `/videos`, `/diapositivas` y `/resultados` van a `/si/p1/...`, y `/si/videos` o `/is2/quiz` a `/si/p1/videos` o `/is2/p1/quiz`. El avance guardado del Parcial 1 se conserva (usa las mismas claves de localStorage que antes).

Todas las preguntas salen de las diapositivas originales del curso y son independientes entre sí. Es solo frontend: el avance, las notas, el tema y la posición de cada video se guardan en el navegador (localStorage).

## Comandos

Requiere Node 18.18 o superior (Netlify usa Node 20 por `netlify.toml`).

```bash
npm install
npm run dev       # desarrollo en http://localhost:5173
npm run build     # genera dist/
npm run preview   # sirve dist/ en http://localhost:4173
```

## Publicar en Netlify

- **Desde GitHub**: Netlify lee `netlify.toml` (comando `npm run build`, carpeta `dist`).
- **Netlify Drop**: `npm run build` y arrastra la carpeta `dist/` a https://app.netlify.com/drop.

`public/_redirects` hace que todas las rutas (/si/p1/videos, /is2/p1/diapositivas…) funcionen al recargar, y `public/_headers` define caché y cabeceras de seguridad.

## Dónde cambiar cosas

| Qué | Archivo |
| --- | --- |
| Preguntas, respuestas, puntos y explicaciones | `src/data/si/questions.json` y `src/data/is2/questions.json` |
| Unidades, videos, diapositivas y PDF de cada materia | `src/subjects/si.ts` y `src/subjects/is2.ts` |
| Cantidad de preguntas al azar | `src/quiz/engine.ts` (`RANDOM_N`) |
| Nota para aprobar y reglas de calificación | `src/quiz/engine.ts` (`PASS`, `grade`) |
| Nombre y GitHub del footer | `src/subjects/index.ts` (`SITE`) |
| Colores de modo claro y oscuro (vino para SI, azul marino para IS2) | `src/styles/tokens.css` |
| Diapositivas, PDF y portadas del repaso final | `public/media/` (SI) y `public/media/is2/` (IS2) |

### Formato de una pregunta

```json
{
  "id": "w3-17", "w": 3, "topic": "Slicing", "type": "mc", "pts": 5,
  "q": "¿Qué imprime print(lst2[1:-1])?", "code": "lst = [10, 8, 6, 4, 2] ...",
  "options": ["[8, 6, 4]", "[10, 6, 4]", "..."], "answer": 1,
  "explain": "Por qué es la correcta", "src": "Week 3 · Slicing in Python - example", "page": 126
}
```

Tipos: `mc` (una correcta, `answer` = índice), `multi` (varias, `answer` = lista de índices), `tf` (`answer` = true/false), `match` (`pairs` = [[izquierda, derecha]], `extra` opcional), `order` (`items` en el orden correcto), `input` (`answer` = respuestas aceptadas, `numeric` opcional). `w` es la unidad (Week o Tema) y `page` es la diapositiva del PDF unificado de esa materia.

Hecho por Fabián Rodas · https://github.com/Fabianrodas
