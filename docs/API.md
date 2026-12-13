# API — Hospedaje y roomies

Contrato entre backend y frontend. Si algo cambia en la API, **se actualiza aquí primero**.
Modelos y catálogos: sección 0.1 de `docs/REQUISITOS_PROYECTO_FINAL.md`.

---

## Generalidades

| Concepto | Valor |
|---|---|
| URL base (local) | `http://localhost:3000/api` |
| URL base (OCI) | `http://<IP_PUBLICA>/api` |
| Formato | JSON (`Content-Type: application/json`) |
| Autenticación | Header `Authorization: Bearer <token>` |
| Expiración del token | `JWT_EXPIRES_IN` (por defecto `1d`) |

### Niveles de acceso

| Acceso | Significado |
|---|---|
| **Público** | Sin token |
| **Con sesión** | Token válido (`verificarToken`) |
| **Dueño** | Con sesión y `aviso.creadoPor` es el usuario actual |
| **Admin** | Con sesión y `usuario.rol === "admin"` (`soloAdmin`) |

### Formato de error

Todos los errores responden con la misma forma:

```json
{ "error": { "message": "Aviso no encontrado" } }
```

| Código | Cuándo |
|---|---|
| `400` | Datos inválidos, falta un campo o el id no es válido |
| `401` | No hay token, o es inválido o expiró |
| `403` | Hay sesión, pero no tiene permiso (no es dueño o no es admin) |
| `404` | El recurso o la ruta no existe |
| `409` | Email ya registrado |
| `500` | Error inesperado del servidor |

Todo error termina en `middleware/errorHandler.js`. Los errores propios se lanzan con `crearError`:

```js
// backend/src/utils/crearError.js
export function crearError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
// En un controlador: throw crearError(404, "Aviso no encontrado");
```

```js
// backend/src/middleware/errorHandler.js
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") { status = 400; message = Object.values(err.errors)[0].message; }
  if (err.name === "CastError") { status = 400; message = "El id no es válido"; }
  if (err.type === "entity.parse.failed") { message = "Los datos enviados no son un JSON válido"; } // ya trae status 400
  if (err.code === 11000) { status = 409; message = "Ese correo ya tiene cuenta. Entra con tu contraseña."; }
  if (status === 500) {
    console.error(err);
    message = "Algo falló en el servidor. Intenta de nuevo.";
  }

  res.status(status).json({ error: { message } });
}
```

> Los mensajes de validación salen de los esquemas de Mongoose, por eso cada regla lleva su mensaje en español (ver sección 0.1 de `docs/REQUISITOS_PROYECTO_FINAL.md`).

### Resumen de endpoints

| Método | Ruta | Acceso | Nivel |
|---|---|---|---|
| GET | `/health` | Público | 1 |
| POST | `/auth/register` | Público | 1 |
| POST | `/auth/login` | Público | 1 |
| GET | `/avisos` | Público | 1 |
| GET | `/avisos/mios` | Con sesión | 2 |
| GET | `/avisos/guardados` | Con sesión | 3 |
| GET | `/avisos/sugerencias` | Público | 2 |
| GET | `/avisos/:id` | Público | 1 |
| GET | `/avisos/:id/contacto` | Con sesión | 2 |
| POST | `/avisos` | Con sesión | 1 |
| PUT | `/avisos/:id` | Dueño | 1 |
| PATCH | `/avisos/:id/disponible` | Dueño | 2 |
| DELETE | `/avisos/:id` | Admin | 1 |
| POST | `/avisos/:id/guardar` | Con sesión | 3 |
| GET | `/usuarios` | Admin | 2 |
| PATCH | `/usuarios/:id/rol` | Admin | 2 |

> En el router, `/avisos/mios`, `/avisos/guardados` y `/avisos/sugerencias` se declaran **antes** de `/avisos/:id`; si no, Express los toma como si fueran un id.

---

## Health

### `GET /health`

**200**

```json
{ "status": "ok" }
```

---

## Auth

### `POST /auth/register`

Crea un usuario **siempre** con rol `usuario` (si el body trae `rol`, se ignora) y lo deja con la sesión iniciada.

**Body**

```json
{ "nombre": "Ana López", "email": "ana@correo.com", "password": "secreto123" }
```

| Campo | Regla |
|---|---|
| `nombre` | Obligatorio |
| `email` | Obligatorio, formato de correo, único |
| `password` | Obligatorio, mínimo 6 caracteres |

**201**

```json
{
  "token": "eyJhbGciOi...",
  "usuario": { "_id": "665f...", "nombre": "Ana López", "email": "ana@correo.com", "rol": "usuario", "guardados": [] }
}
```

**Errores:** `400` faltan campos / password corto · `409` "Ese correo ya tiene cuenta. Entra con tu contraseña."

> La respuesta arma `usuario` a mano con `_id`, `nombre`, `email`, `rol` y `guardados`. Nunca incluye `password` (aunque el documento recién creado lo traiga en memoria).

### `POST /auth/login`

**Body**

```json
{ "email": "ana@correo.com", "password": "secreto123" }
```

**200**: misma forma que en el registro (`{ token, usuario }`).

**Errores:** `400` faltan campos · `401` "Credenciales incorrectas" (mismo mensaje si el email no existe o si la contraseña es incorrecta)

> El token lleva en su payload `{ id, rol }`. El frontend guarda `token` y `usuario` en `localStorage`. `guardados` es la lista de ids de avisos guardados (nivel 3), para pintar marcado el botón "Guardar".

### Middleware de auth

| Middleware | Qué hace | Error |
|---|---|---|
| `verificarToken` | Lee `Authorization: Bearer <token>`, lo verifica con `JWT_SECRET` y deja `req.usuario = { id, rol }` | `401` "Inicia sesión para continuar" (sin token) · `401` "Tu sesión expiró. Vuelve a entrar" (inválido o expirado) |
| `soloAdmin` | Va después de `verificarToken`; revisa `req.usuario.rol === "admin"` | `403` "Solo un administrador puede hacer esto" |

Los dos están en `backend/src/middleware/auth.js`.

El permiso de **dueño** se revisa dentro del controlador: `aviso.creadoPor.toString() === req.usuario.id`.

---

## Avisos

### Objeto `Aviso` (respuesta)

```json
{
  "_id": "6660...",
  "titulo": "Cuarto amueblado cerca del ITL",
  "descripcion": "Cuarto con cama, escritorio y closet. Ambiente tranquilo.",
  "tipo": "Cuarto",
  "municipio": "Torreón",
  "colonia": "Tecnológico",
  "renta": 2800,
  "amueblado": true,
  "etiquetas": ["Ideal para estudiantes", "Cerca de universidad", "Internet incluido"],
  "imagenes": [],
  "disponible": true,
  "creadoPor": { "_id": "665f...", "nombre": "Ana López" },
  "createdAt": "2026-12-14T18:00:00.000Z",
  "updatedAt": "2026-12-14T18:00:00.000Z"
}
```

> El campo `telefono` **nunca** viene en `GET /avisos` ni en `GET /avisos/:id`. Solo se obtiene con `/avisos/:id/contacto` (con sesión) y en `/avisos/mios` (son del propio usuario). En el modelo tiene `select: false`; esos dos endpoints lo piden con `.select("+telefono")`.

### `GET /avisos`

Lista pública. Por defecto solo trae avisos **disponibles** (`disponible: true`). Sin paginación (son pocos avisos). `creadoPor` viene con `populate("creadoPor", "nombre")`.

> Si `municipio`, `tipo` o una etiqueta no existen en el catálogo, simplemente no hay resultados (no es error). `etiquetas` llega como texto y se separa con `split(",")`.

**Query params** (todos opcionales y combinables)

| Parámetro | Ejemplo | Cómo filtra |
|---|---|---|
| `q` | `q=tecnologico` | Texto parcial en `titulo`, `descripcion` o `colonia` (sin distinguir mayúsculas **ni acentos**) |
| `municipio` | `municipio=Matamoros` | Exacto (uno de los 5 de `MUNICIPIOS`) |
| `colonia` | `colonia=coyote` | Colonia o localidad. Parcial, sin distinguir mayúsculas ni acentos |
| `tipo` | `tipo=Cuarto compartido` | Exacto (debe estar en `TIPOS`) |
| `rentaMin` | `rentaMin=2000` | `renta >= rentaMin` |
| `rentaMax` | `rentaMax=4000` | `renta <= rentaMax` |
| `amueblado` | `amueblado=true` | `true` o `false` |
| `etiquetas` | `etiquetas=Pet friendly,Solo mujeres` | Separadas por coma. Trae avisos con **al menos una** de ellas |
| `orden` | `orden=precio_asc` | `recientes` (por defecto) · `precio_asc` · `precio_desc` · `relevancia` |

**Orden por `relevancia`:** se usa automáticamente si vienen `etiquetas` y no se pidió otro `orden`. Primero salen los avisos con **más etiquetas coincidentes**, y en caso de empate, los más recientes. Se calcula en el controlador después del `find`.

**Ejemplo**

```
GET /api/avisos?municipio=Torreón&tipo=Cuarto compartido&rentaMax=3500&etiquetas=Ideal para estudiantes,Internet incluido
```

> El frontend debe codificar los valores con `URLSearchParams` (espacios y acentos). El chip "Amueblado" de la UI se manda como `amueblado=true`, no dentro de `etiquetas`.

**200**: arreglo de avisos (puede ser `[]`).

```json
[ { "_id": "6660...", "titulo": "...", "renta": 2800, "...": "..." } ]
```

**Errores:** `400` si `rentaMin`/`rentaMax` no son números o `orden` no es válido

> **Acentos:** `q` y `colonia` se buscan con `regexSinAcentos()` (ver `docs/REQUISITOS_PROYECTO_FINAL.md`, sección 0.1). "torreon" encuentra "Torreón". `municipio` es exacto porque siempre viene del selector o de una sugerencia, con su acento oficial.

### `GET /avisos/sugerencias` · Público · Nivel 2

Sugerencias para el campo "¿Qué buscas?". El frontend la llama cuando hay **3 letras o más**, esperando ~300 ms después de la última tecla.

**Query:** `q` (obligatorio, mínimo 3 caracteres).

```
GET /api/avisos/sugerencias?q=tecno
```

**200** (máximo 6; primero los municipios, luego colonias o localidades de avisos **disponibles**, sin repetir):

```json
[
  { "tipo": "colonia", "texto": "Tecnológico", "municipio": "Torreón" },
  { "tipo": "colonia", "texto": "Tecnológico de La Laguna", "municipio": "Gómez Palacio" }
]
```

```
GET /api/avisos/sugerencias?q=gomez   →   [ { "tipo": "municipio", "texto": "Gómez Palacio" } ]
```

- Municipios: se filtra el catálogo `MUNICIPIOS` con la misma `regexSinAcentos()`.
- Colonias: `Aviso.find({ colonia: regex, disponible: true }).select("colonia municipio").limit(50)` y se quitan repetidos en JavaScript.
- Con menos de 3 caracteres responde `[]` (no es error).

Al elegir una sugerencia, el frontend navega a `/avisos?municipio=...` (municipio) o `/avisos?municipio=...&q=...` (colonia: su nombre queda escrito en "¿Qué buscas?", así se ve y se puede borrar). Los demás filtros que ya estaban puestos se conservan.

### `GET /avisos/mios` · Con sesión

Avisos creados por el usuario actual, **incluidos los rentados**, ordenados del más reciente al más antiguo. Incluye `telefono`.

**200**: arreglo de avisos.

### `GET /avisos/:id`

**200**: un aviso (sin `telefono`). Se muestra aunque esté rentado; el frontend indica "Rentado".

> Para saber qué vista mostrar, el frontend compara `creadoPor._id` con el `_id` del usuario en sesión: si coincide es el **dueño** (ve sus acciones en lugar del contacto); si `usuario.rol === "admin"` además ve "Eliminar aviso".

**Errores:** `400` id inválido · `404` "Aviso no encontrado"

### `GET /avisos/:id/contacto` · Con sesión

**200**

```json
{ "telefono": "8711234567" }
```

> El frontend arma el enlace: `https://wa.me/52${telefono}?text=Hola, vi tu aviso "${titulo}" en Hospedaje y roomies`.

**Errores:** `401` sin sesión · `404` aviso no encontrado

### `POST /avisos` · Con sesión

**Body**

```json
{
  "titulo": "Cuarto amueblado cerca del ITL",
  "descripcion": "Cuarto con cama, escritorio y closet.",
  "tipo": "Cuarto",
  "municipio": "Torreón",
  "colonia": "Tecnológico",
  "renta": 2800,
  "amueblado": true,
  "etiquetas": ["Ideal para estudiantes", "Internet incluido"],
  "telefono": "8711234567"
}
```

| Campo | Regla |
|---|---|
| `titulo` | Obligatorio, máx. 100 caracteres |
| `descripcion` | Obligatorio, máx. 1000 caracteres |
| `tipo` | Obligatorio, uno de `TIPOS` |
| `municipio` | Obligatorio, uno de los 5 de `MUNICIPIOS` |
| `colonia` | Obligatorio. Colonia o localidad (ej. "Tecnológico", "El Coyote") |
| `renta` | Obligatorio, número ≥ 0 |
| `amueblado` | Opcional, booleano (por defecto `false`) |
| `etiquetas` | Opcional, arreglo con valores de `ETIQUETAS` |
| `telefono` | Obligatorio, 10 dígitos |

`creadoPor` lo asigna el backend con el usuario del token; `disponible` siempre inicia en `true`. Si el body trae esos campos, se ignoran.

**201**: el aviso creado.

**Errores:** `400` validación (el mensaje indica el campo) · `401` sin sesión

> **Nivel 3 (imágenes):** el mismo endpoint acepta `multipart/form-data` con hasta 3 archivos en el campo `imagenes` (JPG/PNG/WEBP, 2 MB c/u). En ese caso `etiquetas` se envía como texto separado por comas (`"Pet friendly,Céntrico"`; vacío = sin etiquetas) y `amueblado` como `"true"` o `"false"`. El frontend siempre publica así, aunque no lleve fotos.
>
> - Primero se valida el aviso y solo si pasa se guardan las fotos en `backend/uploads/` con un nombre al azar. En `imagenes` quedan sus rutas: `["/uploads/3f2a….jpg"]`. Express las sirve en `/uploads` (en OCI, Nginx hace proxy de `/uploads/`).
> - Errores de fotos (`400`): "Las fotos deben ser JPG, PNG o WEBP" · "Cada foto puede pesar máximo 2 MB" · "Puedes subir máximo 3 fotos".

### `PUT /avisos/:id` · Dueño

Actualiza los campos editables (los mismos de `POST`), en JSON. `creadoPor`, `disponible` e `imagenes` no se cambian por aquí: las fotos se eligen al publicar.

**200**: el aviso actualizado.

**Errores:** `400` validación · `401` sin sesión · `403` "No puedes editar un aviso que no es tuyo" · `404`

### `PATCH /avisos/:id/disponible` · Dueño

**Body**

```json
{ "disponible": false }
```

**200**: el aviso actualizado. `false` = **Rentado** (deja de salir en el listado público).

**Errores:** `400` "Disponible debe ser true o false" (si no es booleano) · `401` · `403` "No puedes cambiar un aviso que no es tuyo" · `404`

### `DELETE /avisos/:id` · Admin

Elimina el aviso (y sus imágenes, si las tiene).

**200**

```json
{ "message": "Aviso eliminado" }
```

**Errores:** `401` · `403` "Solo un administrador puede hacer esto" · `404`

### `POST /avisos/:id/guardar` · Con sesión · Nivel 3

Funciona como interruptor: si el aviso no estaba en los guardados del usuario lo agrega, y si ya estaba lo quita. No lleva body.

**200**

```json
{ "guardado": true }
```

`true` = quedó guardado · `false` = se quitó. El frontend actualiza la lista `guardados` del usuario en el AuthContext.

**Errores:** `401` · `404` aviso no encontrado

### `GET /avisos/guardados` · Con sesión · Nivel 3

Avisos guardados por el usuario actual (con `populate`), **incluidos los rentados** (el frontend les pone la etiqueta "Rentado"). Los avisos que el admin eliminó ya no aparecen. Sin `telefono`.

**200**: arreglo de avisos (puede ser `[]`).

---

## Usuarios (admin)

### `GET /usuarios` · Admin

**200**: arreglo de usuarios, **sin `password`**, ordenados por nombre.

```json
[ { "_id": "665f...", "nombre": "Ana López", "email": "ana@correo.com", "rol": "usuario", "createdAt": "..." } ]
```

### `PATCH /usuarios/:id/rol` · Admin

**Body**

```json
{ "rol": "admin" }
```

**200**: el usuario actualizado (sin `password`).

**Errores:** `400` "El rol no es válido" o "No puedes cambiar tu propio rol" (evita que el único admin se quite el rol por error) · `401` · `403` · `404` "Usuario no encontrado"

> Al cambiar de rol, el usuario afectado debe **volver a iniciar sesión** para que su token tenga el rol nuevo.

---

## Uso desde el frontend (`services/api.js`)

Una función base y una función corta por endpoint. Ningún componente usa `fetch` directo.

```js
// frontend/src/services/api.js
const API_URL = import.meta.env.VITE_API_URL;

async function pedir(ruta, opciones = {}) {
  const token = localStorage.getItem("token");
  const headers = {};
  // Con fotos (FormData, nivel 3) el navegador pone su propio Content-Type
  if (!(opciones.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(API_URL + ruta, { ...opciones, headers });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    const error = new Error(datos.error?.message || "No pudimos conectar con el servidor.");
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}

export const obtenerAvisos = (filtros) => pedir(`/avisos?${new URLSearchParams(filtros)}`);
export const obtenerAviso = (id) => pedir(`/avisos/${id}`);
// Publicar siempre manda FormData (campos y fotos); ver POST /avisos
export const crearAviso = (formulario) => pedir("/avisos", { method: "POST", body: formulario });
// ...una función igual de corta por cada endpoint de la tabla
```

- El `message` del error es el de la API, listo para mostrarse en la UI.
- `VITE_API_URL=/api` (ruta relativa). En desarrollo el proxy de Vite manda `/api` a `localhost:3000`; en OCI lo hace Nginx.
- Si llega un `401` y se había mandado token (sesión vencida), `pedir` borra `token` y `usuario` de `localStorage` y manda a `/login`. Un `401` sin token (login con datos incorrectos) solo lanza el error.
- Un `403` lanza el error con el mensaje de la API (por ejemplo "Solo un administrador puede hacer esto"), que la página muestra.

---

## Pruebas rápidas (curl)

```bash
# Salud
curl http://localhost:3000/api/health

# Login
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@roomies.mx\",\"password\":\"admin123\"}"

# Listado con filtros
curl "http://localhost:3000/api/avisos?municipio=Torre%C3%B3n&rentaMax=3500"

# Crear (con token)
curl -X POST http://localhost:3000/api/avisos -H "Content-Type: application/json" -H "Authorization: Bearer <TOKEN>" -d "{\"titulo\":\"Prueba\",\"descripcion\":\"Cuarto de prueba\",\"tipo\":\"Cuarto\",\"municipio\":\"Lerdo\",\"colonia\":\"Centro\",\"renta\":2000,\"telefono\":\"8710000000\"}"
```

> En Windows usa `curl.exe` (en PowerShell, `curl` a secas es otro comando) o, más cómodo, Thunder Client en VS Code. La contraseña del admin es la que se defina en el script seed. La colección de Postman/Thunder debe cubrir todos los endpoints de esta tabla.
