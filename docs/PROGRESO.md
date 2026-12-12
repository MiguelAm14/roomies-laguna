# Progreso — Hospedaje y roomies

Bitácora del proyecto. El agente **lee este archivo al empezar** para saber dónde va el trabajo y **agrega una entrada al terminar cada tarea**.

## Cómo registrar

- Entradas **de la más nueva a la más vieja** (la nueva va hasta arriba de la bitácora).
- Una entrada por tarea terminada (o por sesión de trabajo si fueron varias cosas chicas).
- Corto: lo que hizo, en qué archivos, cómo probarlo y qué falta. Nada de explicaciones largas.
- "Quién" es el integrante que pidió o hizo la tarea (Miguel o Jona). Sin menciones a IA.
- Si algo quedó a medias o falla, se anota en **Pendiente / problemas**; no se oculta.
- Al terminar algo de la lista de estado, se marca `[x]`.

Plantilla:

```md
### AAAA-MM-DD · Título corto de la tarea
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** qué se implementó o cambió.
- **Archivos:** `backend/src/...`, `frontend/src/...`
- **Cómo probar:** comando, endpoint o página.
- **Pendiente / problemas:** lo que falta o falla (o "Nada").
```

---

## Siguiente paso

**Backend de niveles 1 y 2 terminado.** Siguiente (día 2): frontend nivel 1 en su propia rama: Router, `services/api.js`, AuthContext, Login/Registro, Listado con filtros en la URL, Detalle, Publicar y 404. Jona: seed (`npm run seed`) y colección Thunder, y primer despliegue en OCI. Pendiente: invitar a Jona al repo (https://github.com/MiguelAm14/roomies-laguna). Jona crea la instancia en OCI.

> Al terminar cada tarea, el agente reescribe esta sección con lo que sigue.

---

## Estado general

### Nivel 1 (rúbrica)

- [x] Repo con `.gitignore` y `.env.example` (backend y frontend)
- [x] Backend: conexión a Mongo, catálogos, modelos `Usuario` y `Aviso`, `/api/health`
- [x] Auth: registro, login, `verificarToken`, `soloAdmin`
- [x] CRUD de avisos (`GET`, `GET /:id`, `POST`, `PUT`, `DELETE` solo admin) con filtros y orden
- [x] Middleware `notFound` y `errorHandler`
- [ ] Frontend: Router, `services/api.js`, AuthContext
- [ ] Páginas: Inicio, Listado (loading / error / vacío), Detalle, Publicar, Login, Registro, 404
- [ ] Botón Eliminar visible solo para admin
- [ ] Despliegue en OCI: Mongo, PM2, Nginx, acceso por IP pública
- [ ] README (instalación local, OCI, endpoints, usuarios de prueba, quién hizo qué)

### Nivel 2 (núcleo)

- [ ] Chips de características (publicar y filtrar, orden por relevancia)
- [ ] Contacto con sesión + tiras de WhatsApp (`/avisos/:id/contacto`)
- [ ] Rentado / Disponible y página Mis avisos
- [x] Búsqueda sin importar acentos (`regexSinAcentos`)
- [ ] Buscador de Inicio con sugerencias desde 3 letras (`/avisos/sugerencias`)
- [ ] Admin de usuarios (hacer admin / quitar admin)
- [ ] Script seed y colección Postman/Thunder

### Nivel 3 (si sobra tiempo)

- [ ] Imágenes con multer + galería en el detalle
- [ ] Guardados
- [ ] Pantalla para editar aviso
- [ ] Mapa con OpenStreetMap

---

## Bitácora

### 2026-12-12 · Backend nivel 2 (rama `feat/backend-nivel-2`)
- **Quién:** Miguel
- **Nivel:** 2
- **Hecho:** `GET /api/avisos/sugerencias` (desde 3 letras, municipios y luego colonias de avisos disponibles, sin repetir, máximo 6), `GET /api/avisos/mios` (incluye rentados y teléfono), `GET /api/avisos/:id/contacto` (con sesión), `PATCH /api/avisos/:id/disponible` (solo dueño), `GET /api/usuarios` y `PATCH /api/usuarios/:id/rol` (solo admin; no puede cambiar su propio rol). Se completaron en `docs/API.md` los mensajes de error que faltaban.
- **Archivos:** `backend/src/controllers/avisoController.js`, `backend/src/routes/avisoRoutes.js`, `backend/src/controllers/usuarioController.js`, `backend/src/routes/usuarioRoutes.js`, `backend/src/app.js`, `docs/API.md`
- **Cómo probar:** `npm run dev` en `backend/`; `curl.exe "http://localhost:3000/api/avisos/sugerencias?q=tecno"`; los demás piden token: `-H "Authorization: Bearer <TOKEN>"` (el de `/api/usuarios` debe ser de un admin).
- **Pendiente / problemas:** Nada en el backend. Probado con Mongo en una base aparte (40 casos), incluido que guardar `disponible` o `rol` no borra `telefono` ni `password`. Falta la parte del frontend de estas funciones (día 2).

### 2026-12-12 · CRUD de avisos (rama `feat/crud-avisos`)
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** `GET /api/avisos` (solo disponibles; filtros `q`, `municipio`, `colonia`, `tipo`, `rentaMin`, `rentaMax`, `amueblado`, `etiquetas`; orden `recientes`, `precio_asc`, `precio_desc` y `relevancia`, que se usa sola si vienen etiquetas), `GET /:id`, `POST` (con sesión; ignora `creadoPor` y `disponible` del body), `PUT` (solo dueño) y `DELETE` (solo admin). `regexSinAcentos` para `q` y `colonia`. Mensajes en español cuando `renta` o `amueblado` no tienen el tipo correcto (opción `cast` del esquema).
- **Archivos:** `backend/src/controllers/avisoController.js`, `backend/src/routes/avisoRoutes.js`, `backend/src/utils/regexSinAcentos.js`, `backend/src/models/Aviso.js`, `backend/src/app.js`
- **Cómo probar:** `npm run dev` en `backend/`; `curl.exe "http://localhost:3000/api/avisos?q=tecnologico"` y los ejemplos de crear y editar al final de `docs/API.md`.
- **Pendiente / problemas:** Nada. Probado con Mongo en una base aparte (42 casos): cada filtro y su combinación, los 4 órdenes, búsqueda sin acentos, rentado fuera del listado pero visible en el detalle, `telefono` nunca en listado ni detalle, validaciones 400, permisos 401/403 y 404.

### 2026-12-12 · Auth (rama `feat/auth`)
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** `POST /api/auth/register` (siempre crea `usuario`, password con bcrypt, mínimo 6 caracteres) y `POST /api/auth/login` (mismo mensaje si falla el correo o la contraseña). Middleware `verificarToken` (deja `req.usuario = { id, rol }`) y `soloAdmin`. `soloAdmin` usa un solo mensaje, "Solo un administrador puede hacer esto", en lugar de uno por endpoint; actualizado en `docs/API.md`.
- **Archivos:** `backend/src/controllers/authController.js`, `backend/src/routes/authRoutes.js`, `backend/src/middleware/auth.js`, `backend/src/app.js`, `docs/API.md`
- **Cómo probar:** `npm run dev` en `backend/` y `curl.exe -X POST http://localhost:3000/api/auth/register -H "Content-Type: application/json" -d "{\"nombre\":\"Ana\",\"email\":\"ana@correo.com\",\"password\":\"secreto123\"}"`; luego lo mismo en `/api/auth/login` con `email` y `password`.
- **Pendiente / problemas:** Nada. Probado con Mongo en una base aparte: registro (201, rol ignorado, sin `password` en la respuesta), correo repetido 409, faltan campos/password corto/correo inválido 400, login 200/401 (también contra inyección `{ "$ne": null }`), token faltante/inválido/expirado 401, usuario en ruta de admin 403, admin 200.

### 2026-12-12 · Backend base (rama `feat/backend-base`)
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** catálogos, conexión a Mongo, modelos `Usuario` y `Aviso` con mensajes de validación en español, `crearError`, `notFound`, `errorHandler` (también traduce el error de JSON mal formado; actualizado en `docs/API.md`), `app.js` con CORS, JSON, morgan y `/api/health`, y `server.js`.
- **Archivos:** `backend/src/app.js`, `backend/src/server.js`, `backend/src/config/catalogos.js`, `backend/src/config/db.js`, `backend/src/models/Usuario.js`, `backend/src/models/Aviso.js`, `backend/src/utils/crearError.js`, `backend/src/middleware/notFound.js`, `backend/src/middleware/errorHandler.js`, `docs/API.md`
- **Cómo probar:** en `backend/`, copiar `.env.example` a `.env` y `npm run dev`; luego `curl.exe http://localhost:3000/api/health` → `{"status":"ok"}` y `curl.exe http://localhost:3000/api/x` → 404 `{"error":{"message":"Ruta no encontrada"}}`.
- **Pendiente / problemas:** Nada. Probado con MongoDB 9.0 local: conecta, health, 404, JSON mal formado, CORS, validaciones de los modelos, `password` oculto en consultas y correo duplicado → código 11000 (409 en el `errorHandler`).
- **Entorno:** MongoDB Community 9.0 instalado con winget como servicio de Windows (arranque automático) en `D:\MongoDB\Server\9.0\` (datos en `data\`, logs en `log\`). mongosh quedó en `%LOCALAPPDATA%\Programs\mongosh` porque su instalador no permite cambiar la ruta.

### 2026-12-12 · Proyecto y repositorio inicializados
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** `git init` (rama `main`) con `.gitignore` en la raíz. Backend con `package.json` (ESM, scripts `dev`/`start`/`seed`) y dependencias: express 5, mongoose, bcrypt, jsonwebtoken, dotenv, cors, morgan y nodemon. Frontend con la plantilla React de Vite (sin la demo) y `react-router` 7; `index.css` con los tokens de `docs/UI.md`. `.env.example` en los dos.
- **Archivos:** `.gitignore`, `backend/package.json`, `backend/.env.example`, `frontend/package.json`, `frontend/.env.example`, `frontend/index.html`, `frontend/src/App.jsx`, `frontend/src/index.css`
- **Cómo probar:** `npm install` en `backend/` y `frontend/`; en `frontend/`, `npm run dev` (abre en `localhost:5173`) y `npm run build`.
- **Pendiente / problemas:** repo creado (privado) en https://github.com/MiguelAm14/roomies-laguna con el primer commit; falta invitar a Jona como colaborador. El backend aún no tiene `src/` (`npm run dev` no arranca hasta crear `server.js`, que es la siguiente tarea).

### 2026-12-12 · Documentos movidos a `docs/`
- **Quién:** Miguel
- **Nivel:** —
- **Hecho:** la carpeta del proyecto pasa a llamarse `roomies-laguna`. `CLAUDE.md` se queda en la raíz y los demás documentos van en `docs/`; se actualizaron todas las rutas.
- **Archivos:** `CLAUDE.md`, `docs/REQUISITOS_PROYECTO_FINAL.md`, `docs/API.md`, `docs/UI.md`, `docs/PROGRESO.md`
- **Cómo probar:** —
- **Pendiente / problemas:** borrar la carpeta vieja `D:\dev\FS1` cuando se confirme que todo está en `roomies-laguna`.

### 2026-12-12 · Revisión de los documentos para el agente
- **Quién:** Miguel
- **Nivel:** —
- **Hecho:** se agregaron guía de lectura por tarea, comandos y scripts, "terminado cuando", manejo de errores (`crearError` + `errorHandler`), `services/api.js` base, seed completo, organización del CSS, selector de tipo y orden en el listado, pantalla Editar. Se ajustó a Express 5 y React Router 7.
- **Archivos:** `CLAUDE.md`, `docs/REQUISITOS_PROYECTO_FINAL.md`, `docs/API.md`, `docs/UI.md`, `docs/PROGRESO.md`
- **Cómo probar:** —
- **Pendiente / problemas:** Nada.

### 2026-12-12 · Búsqueda sin acentos y sugerencias (documentación)
- **Quién:** Miguel
- **Nivel:** 2
- **Hecho:** se definió `regexSinAcentos()` (probada en Node) y el endpoint `GET /avisos/sugerencias` (desde 3 letras, máximo 6). Se documentó el componente `BuscadorSugerencias`.
- **Archivos:** `docs/REQUISITOS_PROYECTO_FINAL.md`, `docs/API.md`, `docs/UI.md`
- **Cómo probar:** aún no hay código.
- **Pendiente / problemas:** implementarlo en el backend (día 1) y frontend (día 2).

### 2026-12-12 · Diseño y documentación base
- **Quién:** Miguel
- **Nivel:** —
- **Hecho:** requisitos, decisiones del equipo, contrato de la API, estilo "volante limpio" con lienzo final de todas las pantallas, reglas del agente. Catálogo reducido a 5 municipios; localidades como El Coyote van en "Colonia o localidad".
- **Archivos:** `docs/REQUISITOS_PROYECTO_FINAL.md`, `docs/API.md`, `docs/UI.md`, `CLAUDE.md`, `docs/PROGRESO.md`
- **Cómo probar:** —
- **Pendiente / problemas:** llenar repo e IP en los requisitos; Jona define las contraseñas del seed (no subir contraseñas reales).
