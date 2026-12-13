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

**Niveles 1, 2 y 3 terminados (nivel 3 en la rama `feat/nivel-3`, sin commit todavía).** Falta:
1. Commit, PR y merge a `main`.
2. Despliegue completo en OCI con Jona. Ojo con lo nuevo del nivel 3 en Nginx: `client_max_body_size 10M` y `location /uploads/` (ya están en el README). Probar desde el dominio el flujo completo, incluida la subida de una foto.
3. Confirmar con Jona el usuario SSH y la ruta de Nginx del README. Colección de Postman/Thunder (Jona).
4. Ensayo de la demo (sección 9 de los requisitos).

> Al terminar cada tarea, el agente reescribe esta sección con lo que sigue.

---

## Estado general

### Nivel 1 (rúbrica)

- [x] Repo con `.gitignore` y `.env.example` (backend y frontend)
- [x] Backend: conexión a Mongo, catálogos, modelos `Usuario` y `Aviso`, `/api/health`
- [x] Auth: registro, login, `verificarToken`, `soloAdmin`
- [x] CRUD de avisos (`GET`, `GET /:id`, `POST`, `PUT`, `DELETE` solo admin) con filtros y orden
- [x] Middleware `notFound` y `errorHandler`
- [x] Frontend: Router, `services/api.js`, AuthContext
- [x] Páginas: Inicio, Listado (loading / error / vacío), Detalle, Publicar, Login, Registro, 404
- [x] Botón Eliminar visible solo para admin
- [ ] Despliegue en OCI: Mongo, PM2, Nginx, acceso por IP pública
- [x] README (instalación local, OCI, endpoints, usuarios de prueba, quién hizo qué)

### Nivel 2 (núcleo)

- [x] Chips de características (publicar y filtrar, orden por relevancia)
- [x] Contacto con sesión + tiras de WhatsApp (`/avisos/:id/contacto`)
- [x] Rentado / Disponible y página Mis avisos
- [x] Búsqueda sin importar acentos (`regexSinAcentos`)
- [x] Buscador de Inicio con sugerencias desde 3 letras (`/avisos/sugerencias`)
- [x] Admin de usuarios (hacer admin / quitar admin)
- [x] Script seed
- [ ] Colección Postman/Thunder

### Nivel 3 (si sobra tiempo)

- [x] Imágenes con multer + galería en el detalle
- [x] Guardados
- [x] Pantalla para editar aviso
- [x] Mapa con OpenStreetMap (enlace "Ver en el mapa"; sin Leaflet ni mapa incrustado)

---

## Bitácora

### 2026-12-13 · El mapa incluye el estado
- **Quién:** Miguel
- **Nivel:** 3
- **Hecho:** el enlace "Ver en el mapa" ahora busca "colonia, municipio, estado, México". Antes llevaba a otros estados cuando el nombre se repite: "Centro, Lerdo" abría Toluca y "Centro, Francisco I. Madero" abría Hidalgo. El estado sale de `ESTADO_POR_MUNICIPIO` en `constants/catalogos.js`, que solo usa el frontend.
- **Archivos:** `frontend/src/constants/catalogos.js`, `frontend/src/pages/Detalle.jsx`
- **Cómo probar:** abrir el detalle de "Cuarto para estudiante" (Lerdo) y dar clic en "Ver en el mapa": debe abrir Ciudad Lerdo, Durango.
- **Pendiente / problemas:** Nada. Se probaron en el buscador de OpenStreetMap las 6 colonias del seed: todas caen en su municipio y estado correctos.

### 2026-12-13 · Usuario de prueba sin avisos
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** el seed crea un tercer usuario, `nuevo@roomies.mx` / `nuevo123` (rol usuario), sin avisos. Sirve para probar la app como alguien que solo busca: ve Mis avisos vacío y puede guardar avisos y ver el WhatsApp sin ser el dueño. Cada vez que se corre el seed, sus avisos se borran (con sus fotos), así que siempre vuelve a quedar sin avisos.
- **Archivos:** `backend/src/seed.js`, `README.md`, `docs/REQUISITOS_PROYECTO_FINAL.md` (sección "Datos de ejemplo")
- **Cómo probar:** `npm run seed` y entrar con `nuevo@roomies.mx` / `nuevo123`. "Mis avisos" sale vacío. Si publica algo y se vuelve a correr el seed, ese aviso desaparece.
- **Pendiente / problemas:** Nada. Probado: login de los 3 usuarios, contraseña con hash, el aviso de prueba de `nuevo` se borra al correr el seed y los 6 avisos de ejemplo se mantienen.

### 2026-12-13 · Nivel 3: fotos, guardados, editar y mapa (rama `feat/nivel-3`)
- **Quién:** Miguel
- **Nivel:** 3
- **Hecho:**
  - **Fotos (backend):** se agregó `multer`. `POST /avisos` acepta `multipart/form-data` con hasta 3 fotos (JPG/PNG/WEBP, 2 MB cada una). Multer las deja en memoria: el controlador valida el aviso primero y solo entonces las guarda en `backend/uploads/` con un nombre al azar, para que no queden archivos de avisos que no se crearon. Express sirve `/uploads`. Al eliminar un aviso se borran sus fotos, y el seed también borra las de los avisos de prueba que reemplaza. Mensajes de error de fotos en el `errorHandler`.
  - **Guardados (backend):** `POST /avisos/:id/guardar` (interruptor) y `GET /avisos/guardados` (incluye los rentados; los eliminados desaparecen).
  - **Fotos (frontend):** Publicar siempre manda FormData, con un campo de fotos validado en el cliente. `Galeria` en el detalle (foto grande y miniaturas). La tarjeta dice "N fotos" sin mostrar imágenes.
  - **Guardados (frontend):** botón "Guardar / Quitar de guardados" en el detalle (con sesión y si no eres el dueño); `actualizarGuardados` en `AuthContext`; página `Guardados`.
  - **Editar:** `/avisos/:id/editar` reusa Publicar (carga el aviso y su WhatsApp, guarda con `PUT`, las fotos no cambian). Enlace "Editar" en el detalle del dueño y en Mis avisos.
  - **Mapa:** enlace "Ver en el mapa" que abre OpenStreetMap buscando la colonia. Es la alternativa sencilla: sin Leaflet, sin otra dependencia y sin llamar a Nominatim desde la app.
  - **Encabezado:** enlace "Guardados".
  - **Proxy de Vite:** también manda `/uploads`.
- **Archivos:** `backend/package.json` (multer), `backend/src/middleware/upload.js`, `backend/src/middleware/errorHandler.js`, `backend/src/controllers/avisoController.js`, `backend/src/routes/avisoRoutes.js`, `backend/src/app.js`, `backend/src/seed.js`, `frontend/vite.config.js`, `frontend/src/services/api.js`, `frontend/src/context/AuthContext.jsx`, `frontend/src/components/` (`Galeria`, `TarjetaAviso`, `Encabezado`), `frontend/src/pages/` (`Publicar`, `Detalle`, `Guardados`, `MisAvisos`), `frontend/src/App.jsx`, `docs/API.md`, `README.md`
- **Cómo probar:** con `usuario@roomies.mx`, publicar un aviso con 2 o 3 fotos y verlas en el detalle. Editarlo desde Mis avisos. Con `admin@roomies.mx`, guardarlo, verlo en Guardados y eliminarlo (sus fotos se borran de `backend/uploads/`).
- **Pendiente / problemas:** Nada que falle. Backend probado con curl en una base aparte: fotos válidas, inválidas, de más de 2 MB, más de 3, validación fallida sin archivos sueltos, JSON sin fotos, guardar, quitar, rentado en guardados, `PUT` sin tocar fotos y eliminar borrando fotos. Frontend probado en Chrome con 23 casos de nivel 3 (incluye subir archivos reales). Se repitieron los 20 de nivel 1 y los 32 de nivel 2, todos bien y sin errores en la consola. Capturas revisadas en escritorio y en celular. En OCI hay que agregar a Nginx `client_max_body_size` y `location /uploads/` (ya están en el README).

### 2026-12-13 · README terminado
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** README completo: qué hace la app, dominio e IP de OCI, requisitos, instalación local, variables de entorno, usuarios de prueba, scripts, tabla de endpoints con filtros y pruebas con curl, despliegue en OCI paso a paso (dependencias, `.env`, seed, PM2 desde `backend/`, configuración de Nginx, SELinux, redeploy y túnel SSH si falla el puerto 80), estructura y quién hizo qué.
- **Archivos:** `README.md`
- **Cómo probar:** leerlo en GitHub. Los pasos locales ya se probaron. Los de OCI salen de la guía de la sección 8 de los requisitos.
- **Pendiente / problemas:** confirmar con Jona el usuario SSH de la instancia (en el README dice `<usuario>`), la ruta de Nginx y el nombre del archivo `.conf` que usó en el servidor. La fila de Jona en "Equipo" debe completarse con la colección de Thunder cuando exista.

### 2026-12-13 · Frontend nivel 2 (rama `feat/frontend-nivel-2`)
- **Quién:** Miguel
- **Nivel:** 2
- **Hecho:**
  - **Chips:** componente `Chip`. En la barra de filtros los chips buscan en cuanto se activan ("Amueblado" va como `amueblado=true`). Con chips activos, el orden por defecto es "Más coincidencias", y esa opción desaparece si se quitan. También están en Publicar, como selección múltiple.
  - **Sugerencias:** `BuscadorSugerencias` en "¿Qué buscas?" (Inicio y Listado), desde 3 letras y 300 ms después de la última tecla. Se maneja con ↑/↓, Enter y Esc. Al elegir una colonia, su nombre queda en el campo de texto y se pone su municipio.
  - **Contacto:** `ContactoTiras` en el detalle. Sin sesión, el número va oculto y el botón dice "Entrar para ver el WhatsApp" (al entrar regresa al detalle). Con sesión, muestra el número y enlaces a `wa.me`. Si el aviso está rentado, dice "Este lugar ya se rentó.".
  - **Dueño:** en el detalle ve "Marcar como rentado / disponible" en lugar del contacto.
  - **Páginas nuevas:** Mis avisos (`/mis-avisos`, incluye los rentados, con su botón debajo de cada tarjeta) y Usuarios (`/admin/usuarios`, solo admin; tabla en escritorio y lista en celular; "Hacer admin / Quitar admin"; la fila propia dice "Tu cuenta").
  - **Encabezado:** enlaces "Mis avisos" (con sesión) y "Usuarios" (admin).
  - **Celular:** el detalle se reordena para que el contacto quede después del precio.
  - **Fecha:** "hace un momento" para fechas de hace menos de un minuto.
- **Archivos:** `frontend/src/components/` (`Chip`, `BuscadorSugerencias`, `ContactoTiras`, `FiltrosAvisos`, `Encabezado`), `frontend/src/pages/` (`Listado`, `Detalle`, `Publicar`, `MisAvisos`, `Usuarios`), `frontend/src/App.jsx`, `frontend/src/utils/formato.js`, `docs/API.md` (qué hace el frontend al elegir una sugerencia)
- **Cómo probar:** `npm run seed` y `npm run dev` en `backend/` y en `frontend/`. Escribir "tecno" en "¿Qué buscas?". Activar chips en el listado. Abrir un aviso sin sesión y luego con `admin@roomies.mx` (ve el WhatsApp). Con `usuario@roomies.mx`, entrar a Mis avisos y marcar uno como rentado. Con el admin, entrar a Usuarios.
- **Pendiente / problemas:** Nada que falle. Se probó en Chrome con 32 casos de nivel 2 y se repitieron los 20 de nivel 1, sin errores en la consola. Se revisó en escritorio y en celular. `lint` y `build` limpios. Cambio de documentación: al elegir una sugerencia de colonia, el frontend busca con `q` (dentro de su municipio) en lugar de `colonia=`, para que la palabra se vea en el campo y se pueda borrar. Ya está anotado en `docs/API.md`.

### 2026-12-13 · Frontend nivel 1 (rama `feat/frontend-nivel-1`)
- **Quién:** Miguel
- **Nivel:** 1
- **Hecho:** Router con las rutas `/`, `/avisos`, `/avisos/:id`, `/avisos/nuevo` (protegida), `/login`, `/registro` y 404. `AuthContext` (usuario y token en `localStorage`, `login`/`logout`) y `RutaProtegida` (sin sesión → `/login` y al entrar regresa a la página). `Encabezado` (con menú en celular), `Pie` y `TarjetaAviso`. `FiltrosAvisos`, una barra de búsqueda que comparten Inicio y Listado: texto, municipio, tipo y renta máx. Inicio con los 6 avisos más recientes. Listado con los filtros en la URL, orden, contador y estados de carga, error con "Reintentar" y vacío con "Quitar filtros". Detalle con "Eliminar aviso" solo para el admin (pide confirmación). Publicar con formulario controlado y validación por campo. Entrar y Registro. Estilos según `docs/UI.md`; clases comunes en `index.css`.
- **Archivos:** `frontend/src/App.jsx`, `main.jsx`, `index.css`, `context/AuthContext.jsx`, `constants/catalogos.js`, `utils/formato.js`, `components/` (`Encabezado`, `Pie`, `RutaProtegida`, `TarjetaAviso`, `FiltrosAvisos`, cada uno con su `.css`), `pages/` (`Inicio`, `Listado`, `Detalle`, `Publicar`, `Entrar`, `Registro`, `NoEncontrado`)
- **Cómo probar:** `npm run seed` y `npm run dev` en `backend/`; en `frontend/` copiar `.env.example` a `.env` y `npm run dev`; abrir `http://localhost:5173`. Entrar con `usuario@roomies.mx` / `usuario123` y publicar; entrar con `admin@roomies.mx` / `admin123` y eliminar desde el detalle.
- **Pendiente / problemas:** Nada que falle. Se probó en Chrome con 20 casos: filtros y orden, vacío y "Quitar filtros", login incorrecto, redirección a login y regreso, validación y alta de un aviso, Eliminar solo para el admin, 401 con token vencido (borra la sesión y manda a `/login`), Salir, aviso inexistente y 404, sin errores en la consola. También se revisó cómo se ve en escritorio y en celular (390 px). `lint` y `build` limpios. Sin `frontend/.env`, la app no encuentra la API: hay que copiarlo de `.env.example`, igual que en OCI. `FiltrosAvisos` es un componente que no estaba en la lista de la sección 2 de los requisitos; se agregó para no repetir la barra en dos páginas.

### 2026-12-13 · Script seed (rama `chore/config-despliegue`)
- **Quién:** Miguel (OPS-10, lo pidió Jona)
- **Nivel:** 2
- **Hecho:** `npm run seed` crea o actualiza por correo (upsert) `admin@roomies.mx` / `admin123` y `usuario@roomies.mx` / `usuario123` con bcrypt (igual que el registro), y borra y vuelve a crear solo los 6 avisos de `usuario@roomies.mx` (uno rentado). No toca usuarios ni avisos de otros. Se actualizó la sección "Datos de ejemplo" de los requisitos (antes decía que borraba todo) y el README.
- **Archivos:** `backend/src/seed.js`, `README.md`, `docs/REQUISITOS_PROYECTO_FINAL.md`
- **Cómo probar:** en `backend/`, `npm run seed` dos veces → sigue habiendo 2 usuarios y 6 avisos de prueba. Login con `curl.exe` y las cuentas de arriba; `GET /api/avisos` devuelve 5 (el rentado no sale).
- **Pendiente / problemas:** Nada. Probado en una base aparte: dos corridas sin duplicar, un usuario y un aviso ajenos quedaron intactos, y el seed regresa a `usuario` el rol de la cuenta de prueba aunque la hayan hecho admin.

### 2026-12-13 · Configuración para despliegue en OCI (rama `chore/config-despliegue`)
- **Quién:** Miguel (tareas OPS-06, OPS-07, OPS-10 y OPS-11 que pidió Jona)
- **Nivel:** 1
- **Hecho:** la API se detiene con un mensaje claro si falta `MONGODB_URI` o `JWT_SECRET`. `VITE_API_URL=/api` (ruta relativa) y proxy de Vite `/api` → `localhost:3000`. `services/api.js` con una función por endpoint: manda `Bearer`; con 401 y token borra la sesión y manda a `/login`; con 403 lanza el mensaje de la API. Borrador del README (requisitos, instalación local, variables, usuarios de prueba, scripts).
- **Archivos:** `backend/src/server.js`, `frontend/vite.config.js`, `frontend/.env.example`, `frontend/src/services/api.js`, `docs/API.md` (sección "Uso desde el frontend"), `README.md`
- **Cómo probar:** `npm start` en `backend/` y `npm run dev` en `frontend/`; `curl.exe http://localhost:5173/api/health` → `{"status":"ok"}` (pasa por el proxy). Sin `.env`, `node src/server.js` dice qué variable falta y sale con código 1. `npm run build` compila sin errores.
- **Pendiente / problemas:** README sin guía de OCI, endpoints ni "quién hizo qué". `docs/REQUISITOS_PROYECTO_FINAL.md` (sección 3) todavía muestra `VITE_API_URL=http://localhost:3000/api`; no se cambió porque ese archivo solo se edita si se pide.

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
