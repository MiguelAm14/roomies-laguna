# Reglas para el agente — Proyecto Final FS1 (Hospedaje y roomies)

Este archivo define cómo debe trabajar cualquier agente de IA en este repositorio.
Este archivo va en la **raíz** del repo (así se carga solo). Los demás documentos están en `docs/`: ábrelos según la tabla "Qué leer según la tarea"; no los importes con `@`, para no cargarlos completos en cada sesión.

Fuentes de verdad (léelas antes de implementar algo):

- **`docs/REQUISITOS_PROYECTO_FINAL.md`**: requisitos, diseño, modelos, páginas y prioridades.
- **`docs/UI.md`**: estilo visual, componentes y pantallas. Todo el CSS y el JSX siguen este archivo.
- **`docs/API.md`**: contrato de la API (endpoints, filtros, permisos, respuestas y errores). Backend y frontend deben respetarlo; si un endpoint cambia, actualiza `docs/API.md` en el mismo cambio.
- **`docs/PROGRESO.md`**: qué ya está hecho, qué falta y la bitácora. **Léelo al empezar** para saber dónde va el trabajo.

### Qué leer según la tarea

No hace falta leer todo cada vez. Lee `docs/PROGRESO.md` y luego solo lo que toca:

| Tarea | Leer |
|---|---|
| Endpoint o lógica del backend | `docs/API.md` (ese endpoint + "Formato de error") y la sección 0.1 de `docs/REQUISITOS_PROYECTO_FINAL.md` (modelos y catálogos) |
| Página o componente del frontend | `docs/UI.md` (ese componente o pantalla) y `docs/API.md` (qué responde el endpoint + "Uso desde el frontend") |
| Configuración, `.env`, scripts, estructura | Secciones 1, 2 y 3 de `docs/REQUISITOS_PROYECTO_FINAL.md` y la sección 10 de este archivo |
| Despliegue en OCI | Sección 8 de `docs/REQUISITOS_PROYECTO_FINAL.md` |

Las secciones 4, 9, 10, 11 y 12 de `docs/REQUISITOS_PROYECTO_FINAL.md` (rúbrica, demo, roles, catálogo de temas) son para el equipo; léelas solo si se pide.

---

## 1. Autoría y Git

- **Nunca** agregues al agente como coautor: nada de `Co-Authored-By`, "Generated with…", "🤖", firmas ni menciones a IA en commits, PRs, código, comentarios o README.
- No hagas `commit`, `push`, crear ramas ni PRs **a menos que se pida explícitamente**.
- Cada feature nueva se trabaja en **su propia rama** creada desde `main`, nunca directo en `main`. Nombre con el mismo prefijo del commit: `feat/auth`, `feat/crud-avisos`, `fix/filtro-renta`. Antes de implementar una feature, pregunta en qué rama trabajar si no se indicó. Unir la rama a `main` solo cuando se pida.
- La configuración inicial del proyecto (estructura, dependencias, documentos) sí va directo en `main`.
- Mensajes de commit con **Conventional Commits** y en **inglés**, cortos y en imperativo: `feat: add municipality filter`, `fix: validate rent amount`, `docs: update progress log`, `chore: initialize backend and frontend projects`.
- Nunca reescribas historial (`push --force`, `rebase`, `reset --hard`) sin permiso.

## 2. Simplicidad ante todo

El código lo tienen que **entender y explicar los integrantes en la demo**. Si no se puede explicar en una frase, es demasiado complejo.

- Implementa **solo lo que se pide**. No agregues funciones, pantallas, endpoints ni "mejoras" que nadie solicitó.
- Prefiere la solución **más directa** que funcione, aunque no sea la más "elegante".
- **No** crear abstracciones anticipadas: en el backend no hay capa `services/` ni `repositories/` (la lógica va en el controlador), ni factories, clases base, inyección de dependencias o helpers genéricos. Las únicas utilidades previstas son `backend/src/utils/` (`regexSinAcentos.js`, `crearError.js`) y `frontend/src/utils/formato.js`. En el frontend, `services/api.js` sí existe y es el único archivo de esa carpeta.
- Funciones y componentes **cortos** y con una sola responsabilidad.
- Evita código "ingenioso": one-liners difíciles, encadenamientos largos, ternarios anidados.
- Si hay dos formas de hacerlo, elige la que use **menos archivos y menos dependencias**.
- Antes de agregar una dependencia nueva, pregunta. Muchas veces se resuelve con código nativo.

## 3. Stack fijo (no cambiar)

| Capa | Usar | **No** usar |
|---|---|---|
| Lenguaje | JavaScript (ESM, `"type": "module"`) | TypeScript, CommonJS (`require`) |
| Backend | Node.js + **Express 5** + Mongoose | Prisma, PostgreSQL, GraphQL |
| Auth | bcrypt + jsonwebtoken | Passport, OAuth, sesiones |
| Frontend | React + Vite + **React Router 7** (paquete `react-router`), `fetch` | Next.js, Redux, Zustand, React Query |
| Estilos | CSS plano, un archivo por componente (ver `docs/UI.md`) | CSS Modules, Tailwind, Styled Components, librerías UI (MUI, Chakra) |
| BD | MongoDB local (`127.0.0.1:27017`) | Atlas u otra BD en la nube |
| Producción | OCI + PM2 + Nginx | Docker obligatorio, Vercel, Render |

Dependencias permitidas:

- **Backend:** `express`, `mongoose`, `bcrypt`, `jsonwebtoken`, `dotenv`, `cors`, `morgan`. Dev: `nodemon`. `multer` **solo** para las imágenes (nivel 3).
- **Frontend:** `react`, `react-dom`, `react-router`. Todo se importa de `"react-router"` (en la v7, `react-router-dom` es solo un alias: no mezclar los dos). Lo demás viene de la plantilla de Vite.

## 4. Estructura y convenciones

Respeta la estructura de la sección 2 de `docs/REQUISITOS_PROYECTO_FINAL.md`:

- `backend/src/` → `app.js`, `server.js`, `seed.js`, `config/`, `routes/`, `controllers/`, `models/`, `middleware/`, `utils/`
- `frontend/src/` → `components/`, `pages/`, `services/api.js`, `context/`, `constants/`, `utils/`

Convenciones:

| Elemento | Convención | Ejemplo |
|---|---|---|
| Variables y funciones | `camelCase` en español | `obtenerAvisos`, `rentaMax` |
| Constantes | `UPPER_SNAKE_CASE` | `MUNICIPIOS`, `TIPOS` |
| Componentes y modelos | `PascalCase` | `TarjetaAviso.jsx`, `Aviso` |
| Archivos de backend | `camelCase` | `avisoController.js`, `avisoRoutes.js` |
| Rutas REST | plural en minúsculas | `/api/avisos` |

- `const` por defecto, `let` solo si cambia, **nunca `var`**.
- **Backend:** controladores `async` **sin** `try/catch`. En Express 5, si una función async falla, el error llega solo al `errorHandler`. Los errores propios se lanzan con su código: `throw crearError(404, "Aviso no encontrado")` (ver "Formato de error" en `docs/API.md`).
- **Frontend:** `async/await` con `try/catch/finally` (el `finally` apaga el *loading*).
- Usuario actual: `verificarToken` deja `req.usuario = { id, rol }`. Es dueño si `aviso.creadoPor.toString() === req.usuario.id`.
- En Express 5 no se usan rutas con `*` sueltas; el 404 de la API es `app.use(notFound)` sin ruta.
- Componentes **funcionales** con hooks, nunca de clase.
- Todas las llamadas HTTP del frontend van en `src/services/api.js`.
- Respuesta de error uniforme: `{ "error": { "message": "..." } }` con su código HTTP correcto (400, 401, 403, 404, 409, 500).

## 5. Comentarios e idioma

- Código, comentarios, mensajes de error y textos de la UI en **español**.
- Comentarios **breves** y solo donde la lógica no sea obvia. No comentar lo evidente.
- No dejar `console.log` de depuración, código comentado ni `TODO` sin resolver.

## 6. Seguridad básica

- **Nunca** subir `.env`, contraseñas, llaves SSH ni el `JWT_SECRET` real. Solo `.env.example` con valores de ejemplo.
- Nunca subir `node_modules/` ni `dist/`.
- Las contraseñas **siempre** se guardan con hash (bcrypt). Nunca devolver `password` en las respuestas de la API.
- `DELETE /api/avisos/:id` protegido con `verificarToken` + `soloAdmin`. No basta con ocultar el botón en la UI.
- Validar datos en el backend aunque ya se validen en el frontend.

## 7. Forma de trabajar

- Si la tarea ya está definida en estos archivos, **hazla directo**, sin pedir confirmación ni repetir el plan. Explica el plan y espera confirmación solo si vas a salirte de lo especificado o a cambiar la arquitectura.
- Trabaja en **pasos pequeños** que se puedan probar: primero que funcione, luego pulir.
- Después de implementar algo, **verifica que funciona** (levantar el servidor, probar el endpoint con `curl`/Thunder o abrir la página) y di cómo probarlo.
- Si algo del requisito es ambiguo, **pregunta** en lugar de inventar.
- No modificar `docs/REQUISITOS_PROYECTO_FINAL.md` ni este archivo sin que se pida. `docs/API.md` solo se cambia junto con un cambio real de la API.
- Al terminar una tarea, resume en 2–3 líneas qué cambió y qué falta. Sin explicaciones largas.
- **Registra cada tarea terminada en `docs/PROGRESO.md`** (este archivo sí se edita sin pedir permiso): agrega una entrada arriba de la bitácora con la plantilla del archivo y marca `[x]` en el estado general lo que quedó funcionando. Si algo quedó a medias o falla, anótalo en "Pendiente / problemas". En la entrada va el integrante que pidió la tarea, sin menciones a IA (regla 1).

## 8. Entorno

- **Desarrollo:** Windows (`D:\dev\roomies-laguna`). Los comandos deben funcionar en PowerShell o en la terminal de VS Code. Evita comandos exclusivos de Linux en scripts de `package.json`.
- **Producción:** Rocky Linux en OCI. Los comandos de servidor van en el README de despliegue, no en el código.
- Puertos: API `3000`, Vite `5173`, MongoDB `27017`.

## 9. Prioridades (3 días)

Las funciones están clasificadas en **niveles 1, 2 y 3** en la sección 0.1 de `docs/REQUISITOS_PROYECTO_FINAL.md`. Respeta ese orden:

1. **Nivel 1:** lo que evalúa la rúbrica (CRUD, filtros, auth/roles, páginas obligatorias, despliegue en OCI).
2. **Nivel 2:** el núcleo de la app (chips, contacto con WhatsApp, Rentado/Disponible, Mis avisos, buscador con sugerencias y sin acentos, admin de usuarios).
3. Que todo funcione de punta a punta en OCI y que el README esté claro.
4. **Nivel 3** (imágenes, guardados, pantalla de edición, mapa) **solo** cuando lo anterior ya funcione en OCI.

No implementes algo de un nivel superior si hay pendientes de un nivel inferior, salvo que se pida explícitamente.

Estética y optimizaciones van al final. Una app sencilla que funciona vale más que una bonita a medias.

## 10. Comandos

| Dónde | Comando | Para qué |
|---|---|---|
| `backend/` | `npm run dev` | API con nodemon en el puerto 3000 |
| `backend/` | `npm start` | API sin nodemon (la que usa PM2) |
| `backend/` | `npm run seed` | Borra y vuelve a cargar los datos de ejemplo |
| `frontend/` | `npm run dev` | Vite en el puerto 5173 |
| `frontend/` | `npm run build` | Compila a `dist/` |
| cualquiera | `mongosh --eval "db.runCommand({ ping: 1 })"` | Ver que Mongo está arriba |

Scripts de `backend/package.json`:

```json
"scripts": {
  "dev": "nodemon src/server.js",
  "start": "node src/server.js",
  "seed": "node src/seed.js"
}
```

Probar endpoints en Windows con `curl.exe` o Thunder Client (ejemplos al final de `docs/API.md`).

## 11. Una tarea está terminada cuando

- Funciona y se probó (endpoint con curl/Thunder o página en el navegador), sin errores en la consola.
- Respeta `docs/API.md` y `docs/UI.md` (nombres de campos, mensajes y estilos).
- No quedan `console.log`, código comentado ni archivos sin usar.
- `docs/PROGRESO.md` tiene su entrada, las casillas al día y el "Siguiente paso" actualizado.
