# Proyecto Final — Desarrollo Web FullStack I (Ago–Dic 2026)

> Documento base de requisitos. Fuente: página **"Qué debe incluir tu proyecto"** (Unidad 6) y lecciones de arquitectura/estilo del curso en Moodle.
> Usa los checklists `[ ]` para ir marcando avance.

---

## 0. Resumen en una frase

Construir una **app MERN** con **API CRUD sobre MongoDB local**, **SPA en React**, **autenticación JWT con rol admin**, desplegada en una **instancia OCI**, lista para demostrar en **máximo 5 minutos**.

| Regla | Valor |
|---|---|
| Equipo | 3 personas |
| Duración | 3 días |
| Tema | 1 número del catálogo (1–20), sin repetir en el grupo si es posible |
| Base técnica | La misma que *Directorio Laguna* |
| Base de datos | MongoDB **local** |
| Entrega | Instancia **OCI** accesible por IP pública |
| Rúbrica | Igual para todos (100 pts) |

**Datos del equipo**

- Tema elegido: **#14 — Hospedaje y roomies**
- Entidad principal: **Aviso**
- Módulos clave: Municipio/colonia · Renta/amueblado · Detalle · Publicar aviso
- Integrantes / rol:
  - Backend: **Miguel**
  - Frontend: **Miguel**
  - Integración / OCI: **Jona**
- Repo: `________________`
- IP / URL pública: `________________`

---

## 0.1 Diseño de la app: Hospedaje y roomies

**Problema que resuelve:** estudiantes y trabajadores de La Laguna buscan cuarto, depa o roomie. La app reúne **ofertas** de renta y permite buscarlas con filtros y "chips" de características, al estilo Airbnb.

### Decisiones del equipo

| # | Tema | Decisión |
|---|---|---|
| 1 | Tipo de avisos | **Solo ofertas.** Nadie publica "busco roomie"; quien busca usa los filtros (p. ej. tipo *Cuarto compartido*). |
| 2 | Quién publica | Cualquier usuario registrado. Sin roles extra. |
| 3 | Visibilidad | Listado y detalle **públicos**. El **teléfono** solo se ve con sesión iniciada. |
| 4 | Contacto | Botón de **WhatsApp** (`https://wa.me/52XXXXXXXXXX`). |
| 5 | Permisos | El **dueño** marca su aviso como *Rentado* / *Disponible*. Solo el **admin** elimina. |
| 6 | Ubicación | **Municipio** con lista fija de **5 municipios**: Torreón, Gómez Palacio, Lerdo, Matamoros y Francisco I. Madero. **Colonia o localidad** en texto libre (ej. "Tecnológico", "El Coyote"), con búsqueda parcial sin distinguir mayúsculas ni acentos. En el modelo el campo se sigue llamando `colonia`. Mapa con OpenStreetMap queda como plus. |
| 7 | Características | **Chips** seleccionables (pet friendly, solo mujeres, céntrico…) que también sirven para filtrar. |
| 8 | Imágenes | **Opcionales**, hasta 3 por aviso, guardadas en el servidor. **Solo se ven en el detalle** (galería). En el listado las tarjetas son de puro texto y, si hay fotos, indican "3 fotos". Sin fotos, la galería no aparece. |
| 9 | Admins | El registro siempre crea `usuario`. El primer admin se crea con el script seed; un admin puede **hacer admin a otro usuario**. |
| 10 | Mis avisos | Página para ver mis avisos y marcarlos como *Rentado*. |
| 11 | Guardados | Con sesión, el usuario puede **guardar avisos** y verlos en la página *Guardados*. Se guardan en la BD (campo `guardados` en `Usuario`). Un aviso guardado que se renta sigue en la lista con la etiqueta *Rentado*; uno eliminado por el admin simplemente desaparece. |
| + | Búsqueda global | Buscador en Inicio (municipio, tipo, renta máx., chips, texto) que lleva al listado con resultados ordenados por coincidencias. |
| 12 | Acentos en la búsqueda | Los nombres oficiales se guardan **con acento** ("Torreón", "Tecnológico"), pero la búsqueda encuentra igual con o sin acento: "torreon", "tecnologico" y "gomez" funcionan. |
| 13 | Sugerencias | Al escribir **3 letras o más** en "¿Qué buscas?", aparece una lista de hasta 6 sugerencias (municipios y colonias o localidades con avisos disponibles). |

**¿Por qué no geolocalización con OpenStreetMap desde el inicio?** La API gratuita (Nominatim) solo permite **1 petición por segundo**, **prohíbe el autocompletado** y exige identificar la app y dar atribución. Además, mostrar un mapa requiere Leaflet. Se puede hacer, pero no cabe con seguridad en 3 días; queda en el nivel 3.

### Prioridades (3 días)

| Nivel | Qué incluye | Cuándo |
|---|---|---|
| **1. Obligatorio (rúbrica)** | CRUD de avisos, filtros, registro/login, solo admin elimina, páginas obligatorias, despliegue OCI | Sí o sí |
| **2. Núcleo de la app** | Chips, teléfono con login + WhatsApp, Rentado/Disponible, Mis avisos, buscador en Inicio con sugerencias y sin importar acentos, admin asigna admins | Sí, después del nivel 1 |
| **3. Si sobra tiempo** | Imágenes, guardados, pantalla para editar aviso, mapa con OpenStreetMap | Solo con el resto funcionando en OCI |

> El modelo ya incluye el campo `imagenes` desde el principio, para que agregarlas después no rompa nada.

### Catálogos

```js
// backend/src/config/catalogos.js
// Localidades como El Coyote o La Partida van en el campo "colonia", no aquí
export const MUNICIPIOS = ["Torreón", "Gómez Palacio", "Lerdo", "Matamoros", "Francisco I. Madero"];

export const TIPOS = ["Cuarto", "Cuarto compartido", "Departamento", "Casa"];

export const ETIQUETAS = [
  "Pet friendly",
  "Ideal para estudiantes",
  "Cerca de universidad",
  "Solo mujeres",
  "Solo hombres",
  "Céntrico",
  "Buena zona",
  "Parques cercanos",
  "Hospitales cercanos",
  "Transporte cercano",
  "Internet incluido",
  "Servicios incluidos",
  "Baño propio",
  "Estacionamiento",
  "Lavandería",
];
```

> Los mismos catálogos se copian en el frontend (`src/constants/catalogos.js`) para pintar los selects y los chips.

### Modelo `Usuario`

```js
// backend/src/models/Usuario.js
import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema(
  {
    nombre:   { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },  // hash de bcrypt; en login: .select("+password")
    rol:      { type: String, enum: ["usuario", "admin"], default: "usuario" },
    guardados: [{ type: mongoose.Schema.Types.ObjectId, ref: "Aviso" }],  // nivel 3
  },
  { timestamps: true }
);

export default mongoose.model("Usuario", usuarioSchema);
```

### Modelo `Aviso`

```js
// backend/src/models/Aviso.js
import mongoose from "mongoose";
import { MUNICIPIOS, TIPOS, ETIQUETAS } from "../config/catalogos.js";

const avisoSchema = new mongoose.Schema(
  {
    titulo:      { type: String, required: true, trim: true, maxlength: 100 },
    descripcion: { type: String, required: true, trim: true, maxlength: 1000 },
    tipo:        { type: String, enum: TIPOS, required: true },
    municipio:   { type: String, enum: MUNICIPIOS, required: true },
    colonia:     { type: String, required: true, trim: true },       // colonia o localidad (ej. El Coyote)
    renta:       { type: Number, required: true, min: 0 },          // MXN al mes
    amueblado:   { type: Boolean, default: false },
    etiquetas:   [{ type: String, enum: ETIQUETAS }],               // chips
    telefono:    { type: String, required: true, match: /^\d{10}$/, select: false }, // WhatsApp; solo sale con .select("+telefono")
    imagenes:    [{ type: String }],                                // rutas /uploads/... (nivel 3)
    disponible:  { type: Boolean, default: true },                  // false = Rentado
    creadoPor:   { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Aviso", avisoSchema);
```

> **Mensajes en español:** cada regla del esquema lleva su mensaje, porque el `errorHandler` lo manda tal cual a la UI. Ejemplos: `required: [true, "Escribe un título"]`, `min: [0, "La renta no puede ser negativa"]`, `match: [/^\d{10}$/, "El WhatsApp debe tener 10 dígitos"]`, `enum: { values: TIPOS, message: "Elige un tipo de la lista" }`. Con `select: false`, `password` y `telefono` no salen en las consultas a menos que se pidan.

### Búsqueda sin importar acentos

MongoDB ignora mayúsculas con la opción `i` de `$regex`, pero **no** ignora acentos (`$regex` no usa collation). Por eso todas las búsquedas de texto (`q`, `colonia` y sugerencias) arman su expresión regular con esta función:

```js
// backend/src/utils/regexSinAcentos.js
const VARIANTES = { a: "[aáÁ]", e: "[eéÉ]", i: "[iíÍ]", o: "[oóÓ]", u: "[uúÚüÜ]", n: "[nñÑ]" };

// "torreon", "TORREON" o "Torreón" → /t[oóÓ]rr[eéÉ][oóÓ][nñÑ]/i (encuentra "Torreón")
export function regexSinAcentos(texto) {
  const limpio = texto
    .trim()
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")  // quita los acentos de lo que escribió el usuario
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");          // escapa caracteres especiales
  const patron = limpio.split("").map((letra) => VARIANTES[letra] || letra).join("");
  return new RegExp(patron, "i");
}
```

Así no hay que guardar campos extra ni cambiar los datos: en la BD todo sigue con acento.

### API

Endpoints, filtros, permisos, formatos de petición/respuesta y errores: ver **`docs/API.md`**.

### Páginas del frontend

| Página | Ruta | Acceso | Contenido | Nivel |
|---|---|---|---|---|
| Inicio | `/` | Público | Buscador global (municipio, tipo, renta máx., chips, texto) → manda a `/avisos?...` | 1 (buscador: 2) |
| Listado | `/avisos` | Público | Tarjetas de solo texto + filtros sincronizados con la URL · loading / error / vacío | 1 |
| Detalle | `/avisos/:id` | Público | Info, características, galería (si hay fotos) · recuadro de contacto con tiras de WhatsApp (sin sesión: "Entrar para ver el WhatsApp") · Eliminar solo admin | 1 |
| Publicar | `/avisos/nuevo` | Con sesión | Formulario controlado con selector de chips | 1 |
| Editar | `/avisos/:id/editar` | Dueño | La misma página `Publicar` con los datos cargados; si hay `:id` en la ruta, hace `PUT` | 3 |
| Mis avisos | `/mis-avisos` | Con sesión | Mis avisos con botón Rentado / Disponible | 2 |
| Usuarios | `/admin/usuarios` | Solo admin | Tabla de usuarios con botón "Hacer admin" | 2 |
| Guardados | `/guardados` | Con sesión | Mis avisos guardados (mismas tarjetas del listado) | 3 |
| Login / Registro | `/login`, `/registro` | Público | Formularios de auth | 1 |
| 404 | `*` | Público | Página no encontrada | 1 |

> Diseño visual de todas las páginas: ver **`docs/UI.md`**.

> Los filtros del listado viven en la URL (`useSearchParams`). Así el buscador de Inicio solo arma la URL y el listado la lee; además, una búsqueda se puede compartir como enlace.

### Imágenes (nivel 3)

- `multer` con almacenamiento en disco: `backend/uploads/`, máximo **3 imágenes**, **2 MB** cada una, solo JPG/PNG/WEBP.
- Express sirve la carpeta con `app.use("/uploads", express.static("uploads"))`; en OCI, Nginx hace proxy de `/uploads/` igual que de `/api/`.
- `uploads/` va en `.gitignore`. Al eliminar un aviso se borran también sus archivos.
- En el listado **nunca** se muestran fotos; la tarjeta solo dice "3 fotos". Sin imágenes, el detalle no muestra galería (nada de imágenes genéricas).

### Datos de ejemplo (seed)

Script `backend/src/seed.js` (`npm run seed`): conecta a Mongo, crea o actualiza los usuarios de prueba por correo (upsert, contraseñas con bcrypt), **borra y vuelve a crear solo los avisos de `usuario@roomies.mx`** (y borra los de `nuevo@roomies.mx`, que se queda sin avisos) y se desconecta. Se puede correr varias veces sin duplicar nada y sin borrar lo que hayan creado otros usuarios (importante en OCI).

- "Cuarto amueblado cerca del ITL" · Cuarto · Torreón · Tecnológico · $2,800 · amueblado · *Ideal para estudiantes, Cerca de universidad, Internet incluido*
- "Depa 2 recámaras" · Departamento · Gómez Palacio · Centro · $5,500 · *Céntrico, Estacionamiento*
- "Cuarto en casa compartida" · Cuarto compartido · Torreón · Torreón Jardín · $3,000 · amueblado · *Solo mujeres, Buena zona, Parques cercanos*
- "Cuarto para estudiante" · Cuarto · Lerdo · Centro · $2,000 · *Pet friendly, Transporte cercano*
- "Depa de 2 recámaras" · Departamento · Matamoros · El Coyote · $4,200 · *Estacionamiento, Parques cercanos* (para probar localidades)
- "Cuarto con baño propio" · Cuarto · Francisco I. Madero · Centro · $1,800 · *Baño propio, Servicios incluidos* · **Rentado** (`disponible: false`), para probar que no sale en el listado.

Todos con `creadoPor` = `usuario@roomies.mx` y teléfonos de prueba `8710000001`, `8710000002`, … (no reales).

Usuarios de prueba: `admin@roomies.mx` / `admin123` (admin) , `usuario@roomies.mx` / `usuario123` (usuario, dueño de los avisos de ejemplo) y `nuevo@roomies.mx` / `nuevo123` (usuario sin avisos). Están en el seed y en el README: son cuentas de demo, nunca contraseñas reales.

### Reparto de trabajo (2 personas)

| Miguel (Backend + Frontend) | Jona (Integración + OCI) |
|---|---|
| Repo (GitHub), `.gitignore`, `.env.example` | README |
| Modelos, catálogos, CRUD, filtros, búsqueda y orden | Instancia OCI: SSH, Mongo, Node, PM2, Nginx |
| Auth: bcrypt, JWT, `verificarToken` / `soloAdmin` / dueño | CORS y prueba de auth extremo a extremo |
| Páginas React, `services/api.js`, AuthContext | Script seed (con chips y admin) y colección Postman/Thunder |
| Buscador de Inicio, chips, Mis avisos, admin de usuarios | Clonar el repo en OCI, desplegar y redeploy |
| (nivel 3) Imágenes con multer, guardados | (nivel 3) Proxy de `/uploads/` en Nginx · ensayo de la demo |


---

## 1. Stack obligatorio

| Capa | Tecnología |
|---|---|
| Base de datos | MongoDB local (Community o Docker) + **Mongoose** |
| API | **Node.js + Express**, módulos **ESM** (`"type": "module"`) |
| Frontend | **React + Vite + React Router** |
| Auth | Registro/login, **bcrypt**, **JWT**, roles `usuario` / `admin` |
| Producción | Instancia **OCI** (Rocky Linux u OS del lab) + Mongo en el servidor + **PM2** + **Nginx** |

Dependencias sugeridas:

```bash
# backend
npm i express@5 mongoose bcrypt jsonwebtoken dotenv cors morgan
npm i -D nodemon
npm i multer            # solo si se hacen imágenes (nivel 3)

# frontend
npm create vite@latest frontend -- --template react
npm i react-router            # v7: se importa de "react-router" · las peticiones con fetch
```

> En las lecciones de la Unidad 5 aparecen TypeScript, Zod, React Query, Helmet, multer y S3. **No son obligatorios**; úsalos solo si el equipo tiene tiempo.

---

## 2. Estructura de carpetas obligatoria

```text
roomies-laguna/
├── backend/
│   ├── src/
│   │   ├── app.js            # crea y configura Express (exporta app)
│   │   ├── server.js         # conecta a Mongo y hace app.listen
│   │   ├── config/           # db.js, catalogos.js
│   │   ├── routes/           # define endpoints → llama controllers
│   │   ├── controllers/      # lee req, llama lógica/modelo, responde
│   │   ├── models/           # esquemas Mongoose
│   │   ├── middleware/       # auth, roles, notFound, errorHandler, upload
│   │   ├── utils/            # regexSinAcentos.js, crearError.js
│   │   └── seed.js           # datos de ejemplo (npm run seed)
│   ├── uploads/              # imágenes subidas (NO va en Git)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Encabezado, BuscadorSugerencias, TarjetaAviso, ContactoTiras, Chip, Galeria, Pie, RutaProtegida
│   │   ├── pages/            # Inicio, Listado, Detalle, Publicar, MisAvisos, Guardados, Usuarios, Entrar, Registro, NoEncontrado
│   │   ├── services/api.js   # TODAS las llamadas HTTP centralizadas aquí
│   │   ├── context/          # AuthContext (usuario, token, login/logout)
│   │   ├── constants/        # catalogos.js (municipios, tipos, chips)
│   │   ├── utils/            # formato.js (renta y "hace 3 días")
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── REQUISITOS_PROYECTO_FINAL.md
│   ├── API.md                # contrato de la API
│   ├── UI.md                 # estilo visual y pantallas
│   └── PROGRESO.md           # estado y bitácora de avance
├── .gitignore                # node_modules, .env, dist, uploads
├── CLAUDE.md                 # reglas para el agente (en la raíz para que se cargue solo)
└── README.md
```

### Prohibido en la entrega

- ❌ Subir `.env` con secretos
- ❌ Subir `node_modules`
- ❌ Entregar solo frontend o solo backend
- ❌ Usar un tema distinto al asignado sin avisar al profesor

---

## 3. Variables de entorno

**`backend/.env.example`**

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/roomies_laguna
JWT_SECRET=cambia_esto_por_un_secreto_largo
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
```

**`frontend/.env.example`**

```env
VITE_API_URL=http://localhost:3000/api
```

> En producción (OCI) la API sigue usando `127.0.0.1:27017` porque Mongo corre en la misma instancia. El `.env` de producción se crea **en el servidor**, nunca en Git.

Verificar Mongo:

```bash
mongosh --eval "db.runCommand({ ping: 1 })"   # → ok: 1
```

---

## 4. Requisitos funcionales

### A. Backend (20 pts)

- [ ] CRUD completo de la entidad principal:
  - [ ] `GET    /api/<recurso>` — lista
  - [ ] `GET    /api/<recurso>/:id` — detalle
  - [ ] `POST   /api/<recurso>` — crear
  - [ ] `PUT    /api/<recurso>/:id` — actualizar
  - [ ] `DELETE /api/<recurso>/:id` — eliminar (**solo admin**)
- [ ] Persistencia en MongoDB local (al reiniciar Node con Mongo arriba, los datos siguen)
- [ ] `.env.example` con la URI local de ejemplo
- [ ] Validaciones: campos obligatorios + catálogo/`enum` del dominio
- [ ] **Al menos 2 filtros por query string** (ej. `?municipio=Torreón&rentaMax=3500`)
- [ ] Middleware: JSON, logger (ej. morgan), 404 de rutas, manejador de errores
- [ ] `GET /api/health` (o similar) para verificar que la API vive

Endpoints de autenticación:

- [ ] `POST /api/auth/register`
- [ ] `POST /api/auth/login` → devuelve `{ token, usuario }`
- [ ] (opcional) `GET /api/auth/me`

### B. Frontend (20 pts)

- [ ] Páginas: **Inicio, Listado, Detalle, Alta, 404**
- [ ] **Login y Registro** (páginas o vistas claras)
- [ ] Listado con estados **loading / error / vacío**
- [ ] Formulario de alta **controlado** + validación en cliente + `POST`
- [ ] Tras crear: redirigir a detalle o listado
- [ ] Llamadas centralizadas en `src/services/api.js`

### C. Integración y seguridad (15 pts)

- [ ] CORS configurado para el origen del frontend
- [ ] Variables de entorno + `.env.example` (backend y frontend)
- [ ] JWT: el frontend envía `Authorization: Bearer <token>` en rutas protegidas
- [ ] Solo **admin** puede `DELETE` (u otra acción sensible equivalente)
- [ ] La UI **oculta o deshabilita "Eliminar"** si el usuario no es admin
- [ ] Errores claros (mensajes JSON consistentes)

### D. Despliegue OCI (20 pts)

- [ ] Instancia en OCI en estado *Running*, accesible por **SSH con llave**
- [ ] Security List / NSG con puertos **22** y **80** abiertos
- [ ] MongoDB instalado y corriendo en la instancia
- [ ] Repo clonado y `.env` de producción creado en el servidor
- [ ] API arriba con **PM2** (`pm2 status`)
- [ ] Frontend compilado con `npm run build`
- [ ] **Nginx** sirviendo `dist/` y haciendo proxy de `/api` al puerto de Node
- [ ] Flujo completo probado desde la IP/URL pública (login, listar, crear)
- [ ] README con pasos de despliegue / redeploy
- [ ] Si el puerto 80 falla: túnel SSH documentado

### E. Documentación y calidad (10 pts)

- [ ] README: instalación local, despliegue en OCI, endpoints, usuarios de prueba
- [ ] Indicar **quién hizo qué** (roles del equipo)
- [ ] Datos de ejemplo con sabor local (Laguna / México)
- [ ] Repo limpio y código legible (ver sección 7)

### F. Demo / equipo (15 pts)

- [ ] Demo en vivo **≤ 5 minutos**, preferente desde OCI
- [ ] Los **3 integrantes** pueden explicar el flujo completo

### ⭐ Plus (puntos extra, opcional)

- [ ] Edición (`PUT`) desde la UI
- [ ] Colección Thunder Client / Postman
- [ ] Script `seed` de datos de ejemplo

---

## 5. Modelos

Los modelos definitivos (`Usuario`, `Aviso`) y los catálogos están en la **sección 0.1**.

---

## 6. Arquitectura y patrones esperados (vistos en clase)

### Backend

- **Separación `app` / `server`**: `app.js` configura Express; `server.js` conecta a Mongo y escucha.
- **Capas**: `routes → controllers → models`. Sin capa `services` en el backend: la lógica va en el controlador.
- **Controladores**: leen `req`, usan el modelo y responden. Son `async` y no llevan `try/catch`: en Express 5 los errores de funciones async llegan solos al `errorHandler` (ver `docs/API.md`).
- **Manejo de errores centralizado**: un middleware `errorHandler` final y una respuesta JSON uniforme:

```json
{ "error": { "message": "Aviso no encontrado" } }
```

- **Middleware de auth**: `verificarToken` (lee `Authorization: Bearer`) y `soloAdmin` (revisa `req.usuario.rol`).
- **Códigos HTTP correctos**: 200, 201 (creado), 400 (validación), 401 (sin token), 403 (sin permiso), 404, 409 (duplicado), 500.

Orden típico en `app.js`:

```js
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use(morgan("dev"));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/avisos", avisoRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use(notFound);      // 404 de rutas
app.use(errorHandler);  // siempre al final
```

### Frontend

- **Componentes funcionales + hooks** (`useState`, `useEffect`, `useContext`).
- **Presentacionales vs contenedores**: las páginas manejan estado/fetch; los componentes reciben props.
- **AuthContext** para guardar usuario y token (localStorage) y exponer `login` / `logout`.
- **Rutas protegidas** con el componente `RutaProtegida` (sin sesión → `/login`; con `soloAdmin` y sin ser admin → `/`).
- **`services/api.js`** como único punto de acceso HTTP (agrega el header `Authorization` automáticamente).
- **Formularios controlados** (`value` + `onChange`) con validación antes de enviar.
- **Mobile-first / responsivo** (Flexbox / Grid / media queries).

---

## 7. Convenciones de código (rubro "Calidad")

| Elemento | Convención | Ejemplo |
|---|---|---|
| Variables y funciones | `lowerCamelCase` | `rentaMax`, `obtenerAvisos()` |
| Constantes | `UPPER_SNAKE_CASE` | `MUNICIPIOS`, `ETIQUETAS` |
| Componentes React | `PascalCase` | `TarjetaAviso.jsx`, `Publicar.jsx` |
| Modelos Mongoose | `PascalCase` singular | `Aviso`, `Usuario` |
| Rutas REST | plural, minúsculas | `/api/avisos`, `/api/usuarios` |
| Hooks propios | prefijo `use` | `useAuth`, `useFetch` |

Buenas prácticas:

- `const` por defecto, `let` solo si cambia; **nunca `var`** ni variables globales.
- En el frontend, `async/await` con `try/catch` (y `finally` para apagar el *loading*). En el backend, ver sección 6.
- Nombres descriptivos; **claridad sobre "código ingenioso"**.
- Archivos y componentes pequeños con **una sola responsabilidad**.
- Comentarios solo para lógica no obvia.
- Formato consistente (recomendado **ESLint + Prettier**).
- No registrar secretos en logs ni subirlos al repo.

---

## 8. Despliegue en OCI — guía rápida

```bash
# 1. Conectarse
ssh -i ~/.ssh/llave_oci opc@<IP_PUBLICA>

# 2. Dependencias (Rocky Linux)
sudo dnf install -y git nginx
# Node LTS (nvm o repositorio NodeSource) y MongoDB Community (repo oficial)
sudo npm i -g pm2
sudo systemctl enable --now mongod nginx

# 3. Firewall del SO (además de la Security List de OCI)
sudo firewall-cmd --permanent --add-service=http && sudo firewall-cmd --reload

# 4. Código
git clone <repo> && cd <repo>
cd backend && npm ci && cp .env.example .env && nano .env   # valores de producción
pm2 start src/server.js --name api && pm2 save && pm2 startup
cd ../frontend && npm ci && npm run build                    # VITE_API_URL=/api
sudo cp -r dist/* /usr/share/nginx/html/
```

`/etc/nginx/conf.d/app.conf`:

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header Authorization $http_authorization;
        client_max_body_size 10M;   # para subir imágenes
    }

    location /uploads/ {             # solo si hay imágenes (nivel 3)
        proxy_pass http://127.0.0.1:3000;
    }

    location / {
        try_files $uri /index.html;   # necesario para React Router
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
# Si SELinux bloquea el proxy:
sudo setsebool -P httpd_can_network_connect 1
```

**Redeploy:** `git pull` → `npm ci` → `pm2 restart api` → `npm run build` → copiar `dist/`.

---

## 9. Guion de demo (máx. 5 min)

1. Abrir la app por la IP/URL de OCI → **Inicio**: qué problema resuelve.
2. **Buscador global**: Torreón + Cuarto compartido + chips *Ideal para estudiantes* → resultados ordenados por coincidencias.
3. Abrir un **detalle** sin sesión → las tiras de contacto están grises con el número oculto ("Entrar para ver el WhatsApp").
4. **Registrarse / iniciar sesión** → las tiras muestran el número y abren **WhatsApp**.
5. **Publicar** un aviso con chips desde el formulario → aparece en el listado.
6. En **Mis avisos**, marcarlo como **Rentado** → desaparece del listado público.
7. Como usuario normal no hay botón **Eliminar** (y la API responde 403).
8. Entrar como **admin** → eliminar un aviso · en **Usuarios**, hacer admin a otro usuario.
   - (Si se hizo el nivel 3) guardar un aviso y abrir **Guardados**; abrir un aviso con fotos para ver la galería.
9. Evidencia de infraestructura: `pm2 status`, config de Nginx, Mongo en el servidor.

---

## 10. Rúbrica (100 pts)

| Bloque | Qué se evalúa | Pts |
|---|---|---|
| A. Backend | Estructura, CRUD, MongoDB local, validación, filtros | 20 |
| B. Frontend | Router, consumo de API, formulario, UX básica | 20 |
| C. Integración | CORS, env, JWT, roles, errores claros | 15 |
| D. Despliegue OCI | SSH, Mongo en servidor, PM2, Nginx, acceso por IP/URL | 20 |
| E. Calidad | Repo, README (local + OCI), código legible | 10 |
| F. Demo / equipo | Demo 5 min en OCI, participación de los 3, dominio coherente | 15 |
| **Total** | | **100** |

---

## 11. Roles sugeridos por el curso (para 3 personas — ver reparto real en la sección 0.1)

| Rol | Enfoque |
|---|---|
| Backend | API, Mongo, JWT, validaciones, README de endpoints |
| Frontend | Páginas React, formularios, `services/api.js`, estados de UI |
| Integración / OCI | CORS, env, auth extremo a extremo, README, instancia OCI (SSH, PM2, Nginx), ensayo de demo |

> En la demo **los tres** deben poder explicar el flujo completo.

---

## 12. Catálogo de temas

Todos comparten: auth JWT, CRUD, filtros, SPA y despliegue OCI. Renombra rutas y modelos a tu dominio (ej. `/api/vacantes`, `/api/reportes`).

| # | Proyecto | Entidad | Módulos clave |
|---|---|---|---|
| 1 | Directorio Laguna Pro | Negocio | Catálogo por giro/municipio · Destacados · Horario · Alta |
| 2 | Bolsa de empleo ITL / Laguna | Vacante | Listado · Filtro modalidad/municipio · Detalle · Publicar vacante |
| 3 | Clasificados Laguna | Anuncio | Tablero · Precio/estado · Detalle + contacto · Publicar |
| 4 | Agenda cultural Laguna | Evento | Listado por fecha/municipio · Sede/tipo · Detalle · Alta |
| 5 | Reporte ciudadano | Reporte | Listado colonia/municipio · Estatus · Crear reporte · Admin cierra |
| 6 | Adopciones responsables | Mascota | Catálogo especie/municipio · Disponible/adoptada · Ficha · Registrar |
| 7 | Tutorías entre estudiantes | Tutoria | Listado materia/modalidad · Tutor/campus · Detalle · Publicar |
| 8 | Rutas y transporte local | Ruta | Catálogo origen–destino · Tarifa · Detalle · Alta/mantenimiento |
| 9 | Directorio médico Laguna | Consultorio | Especialidad/municipio · Teléfono/horario · Ficha · Alta |
| 10 | Mercado de comida típica | Puesto | Zona/tipo · Platillo emblemático · Detalle · Registrar puesto |
| 11 | Inventario de taller / lab | Equipo | Inventario · Estado (disponible/prestado) · Ficha · Alta |
| 12 | Club deportivo / ligas | Partido o Equipo | Listado disciplina/municipio · Sede o categoría · Detalle · Alta |
| 13 | Biblioteca de apuntes | Recurso | Carrera/materia · Tipo PDF/link · Detalle · Publicar recurso |
| 14 | Hospedaje y roomies | Aviso | Municipio/colonia · Renta/amueblado · Detalle · Publicar aviso |
| 15 | Bitácora de servicio social | Actividad | Institución · Horas/evidencia · Detalle · Registrar actividad |
| 16 | Guía de trámites municipales | Tramite | Dependencia/municipio · Requisitos/costo · Detalle · Alta fichas |
| 17 | Lost & Found campus | Objeto | Lugar/estatus · Detalle + contacto · Reportar · Admin cierra |
| 18 | Catálogo de proveedores escolares | Proveedor | Giro/municipio · Contacto · Ficha · Alta |
| 19 | Agenda de citas (negocio local) | Cita | Agenda fecha-hora/servicio · Estatus · Agendar · Admin cancela |
| 20 | Alertas ambientales Laguna | Alerta | Zona/nivel · Vigencia · Detalle · Publicar / retirar |

---

## 13. Plan sugerido para los 3 días

| Día | Miguel (Backend + Frontend) | Jona (Integración / OCI) |
|---|---|---|
| 1 | **Repo** (`.gitignore`, `.env.example`) e invitar a Jona · **Backend niveles 1 y 2:** conexión Mongo, catálogos, modelos, `/api/health`, auth, CRUD completo de avisos (incluye `PUT`) con filtros/búsqueda sin acentos/orden, sugerencias, contacto, mis avisos, disponible, usuarios/rol, 404 y errorHandler | Crear instancia OCI e instalar Node, Mongo, Nginx y PM2 · script seed · colección Postman/Thunder probando todos los endpoints |
| 2 | **Frontend niveles 1 y 2:** Router, `services/api.js`, AuthContext, Login/Registro, Listado con filtros en la URL, Detalle con WhatsApp, Publicar con chips, Inicio con buscador y sugerencias, Mis avisos, Usuarios, 404 | CORS, prueba de auth extremo a extremo · primer despliegue completo en OCI |
| 3 | Corregir lo que falle en OCI · **nivel 3** si todo funciona: imágenes, guardados, pantalla de edición | Redeploy final (proxy de `/uploads/` si hay imágenes) · README · **ensayo de demo juntos** |

> Regla de oro: **no empezar el nivel 3 hasta que los niveles 1 y 2 funcionen en OCI.** Si el día 3 se complica, se presenta sin imágenes; la rúbrica no las pide.
