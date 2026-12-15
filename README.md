# Roomies Laguna — Hospedaje y roomies

Proyecto final de Desarrollo Web FullStack I (tema #14). Avisos de cuartos, departamentos y casas en renta en La Laguna: Torreón, Gómez Palacio, Lerdo, Matamoros y Francisco I. Madero. Quien busca usa filtros y chips; quien renta publica su aviso y recibe mensajes por WhatsApp.

- **En línea:** http://23130563.fs1.jcarlos19.com (instancia de Oracle Cloud, IP `150.136.252.63`)
- **Backend:** Node.js + Express 5 + MongoDB local (Mongoose), autenticación con JWT y bcrypt.
- **Frontend:** React + Vite + React Router 7, CSS plano.
- **Producción:** OCI (Rocky Linux) con PM2 y Nginx.

## Qué hace

- Listado público de avisos con filtros: texto, municipio, tipo, renta máxima, amueblado y chips de características ("Pet friendly", "Solo mujeres", "Cerca de universidad"…). Los filtros viven en la URL.
- Búsqueda sin importar acentos ("torreon" encuentra "Torreón") y sugerencias desde 3 letras.
- Detalle del aviso. El WhatsApp solo se ve con sesión iniciada, en las "tiras" del recuadro de contacto.
- Registro e inicio de sesión. Cualquier usuario publica avisos y, en **Mis avisos**, los marca como *Rentado* o *Disponible*.
- Roles: solo el **admin** elimina avisos y puede hacer admin a otro usuario (página **Usuarios**).
- Fotos opcionales (hasta 3 por aviso) que se ven en la galería del detalle; en el listado la tarjeta solo dice "3 fotos".
- Con sesión se pueden **guardar** avisos (página **Guardados**) y el dueño puede **editar** su aviso.
- Enlace "Ver en el mapa" que abre OpenStreetMap con la colonia del aviso.

## Requisitos

- Node.js 20 o más nuevo
- MongoDB corriendo en `127.0.0.1:27017`
- Git

Ver que Mongo está arriba:

```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

## Instalación local

```bash
# 1. Clonar
git clone https://github.com/MiguelAm14/roomies-laguna.git
cd roomies-laguna

# 2. Backend
cd backend
npm install
cp .env.example .env        # en PowerShell: Copy-Item .env.example .env
npm run seed                # carga los usuarios y avisos de prueba
npm run dev                 # API en http://localhost:3000

# 3. Frontend (en otra terminal)
cd frontend
npm install
cp .env.example .env        # en PowerShell: Copy-Item .env.example .env
npm run dev                 # app en http://localhost:5173
```

Probar la API: `curl http://localhost:3000/api/health` → `{"status":"ok"}`.

El frontend llama a la API con la ruta relativa `/api`. En desarrollo, Vite manda `/api` al backend local (`localhost:3000`); en producción lo hace Nginx.

## Variables de entorno

Los archivos `.env` **no se suben a Git**. Se copian de `.env.example` y se llenan en cada máquina.

### `backend/.env`

| Variable | Ejemplo | Para qué |
|---|---|---|
| `PORT` | `3000` | Puerto de la API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/roomies_laguna` | Conexión a MongoDB (base `roomies_laguna`). **Obligatoria** |
| `JWT_SECRET` | `cambia_esto_por_un_secreto_largo` | Firma de los tokens. En producción, uno largo y aleatorio. **Obligatoria** |
| `JWT_EXPIRES_IN` | `1d` | Duración de la sesión |
| `CORS_ORIGIN` | `http://localhost:5173` | Origen permitido del frontend. En producción, el dominio de la app |

Si falta `MONGODB_URI` o `JWT_SECRET`, la API no arranca y dice qué variable falta.

### `frontend/.env`

| Variable | Ejemplo | Para qué |
|---|---|---|
| `VITE_API_URL` | `/api` | Base de las llamadas a la API (igual en local y en producción) |

Vite lee esta variable **al compilar**: el `.env` tiene que existir antes de `npm run build`.

## Usuarios de prueba

Los crea `npm run seed`. Son cuentas de demo, no contraseñas reales.

| Correo | Rol | Contraseña |
|---|---|---|
| `admin@roomies.mx` | admin | `admin123` |
| `usuario@roomies.mx` | usuario | `usuario123` |
| `nuevo@roomies.mx` | usuario | `nuevo123` |

El seed se puede correr varias veces: crea o actualiza estos 3 usuarios (busca por correo, no duplica), vuelve a crear solo los avisos de `usuario@roomies.mx` y deja a `nuevo@roomies.mx` sin avisos, para probar la app como alguien que solo busca. Los usuarios y avisos que haya creado otra gente no se tocan.

## Scripts

| Dónde | Comando | Para qué |
|---|---|---|
| `backend/` | `npm run dev` | API con nodemon (puerto 3000) |
| `backend/` | `npm start` | API sin nodemon (la que usa PM2) |
| `backend/` | `npm run seed` | Crea o actualiza los usuarios y avisos de prueba |
| `frontend/` | `npm run dev` | Vite (puerto 5173) |
| `frontend/` | `npm run build` | Compila a `dist/` |

## Endpoints

Base: `/api`. El contrato completo, con cuerpos, respuestas y errores, está en [`docs/API.md`](docs/API.md).

| Método | Ruta | Acceso | Para qué |
|---|---|---|---|
| GET | `/health` | Público | Ver que la API está arriba |
| POST | `/auth/register` | Público | Crear cuenta (siempre con rol `usuario`) |
| POST | `/auth/login` | Público | Iniciar sesión; responde `{ token, usuario }` |
| GET | `/avisos` | Público | Listado de avisos disponibles con filtros y orden |
| GET | `/avisos/sugerencias?q=` | Público | Sugerencias de municipios y colonias (desde 3 letras) |
| GET | `/avisos/mios` | Con sesión | Mis avisos, incluidos los rentados |
| GET | `/avisos/guardados` | Con sesión | Avisos que guardé |
| GET | `/avisos/:id` | Público | Detalle de un aviso (sin teléfono) |
| GET | `/avisos/:id/contacto` | Con sesión | WhatsApp del aviso |
| POST | `/avisos` | Con sesión | Publicar un aviso (JSON, o `multipart/form-data` con hasta 3 fotos en `imagenes`) |
| PUT | `/avisos/:id` | Dueño | Editar un aviso (las fotos no cambian) |
| PATCH | `/avisos/:id/disponible` | Dueño | Marcar como rentado o disponible |
| POST | `/avisos/:id/guardar` | Con sesión | Guardar o quitar de guardados (interruptor) |
| DELETE | `/avisos/:id` | Admin | Eliminar un aviso y sus fotos |
| GET | `/usuarios` | Admin | Lista de usuarios |
| PATCH | `/usuarios/:id/rol` | Admin | Hacer admin o quitar admin |

Filtros de `GET /avisos` (todos opcionales y combinables): `q`, `municipio`, `colonia`, `tipo`, `rentaMin`, `rentaMax`, `amueblado`, `etiquetas` (separadas por coma) y `orden` (`recientes`, `precio_asc`, `precio_desc`, `relevancia`).

Las rutas con sesión piden el header `Authorization: Bearer <token>`. Todos los errores responden igual: `{ "error": { "message": "..." } }`, con su código (400, 401, 403, 404, 409 o 500).

Pruebas rápidas (en Windows, `curl.exe`):

```bash
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@roomies.mx\",\"password\":\"admin123\"}"
curl "http://localhost:3000/api/avisos?municipio=Torre%C3%B3n&rentaMax=3500"
```
### Colección de Postman

La colección lista para probar todos los endpoints (incluyendo permisos por rol y casos de error) está en [`docs/coleccion-api.json`](docs/coleccion-api.json).

1. En Postman haz clic en **Import** y selecciona `docs/coleccion-api.json`.
2. Usa las variables incluidas en la colección (o crea un *Environment* con `baseUrl` apuntando a `http://23130563.fs1.jcarlos19.com/api`, `tokenUsuario`, `tokenAdmin`, `avisoId` y `anaId`).
3. Ejecuta las peticiones en orden (`01` a `19`): los scripts de prueba guardan automáticamente los tokens e IDs conforme avanzas.


## Despliegue en OCI

La app corre en una sola instancia: MongoDB, la API con PM2 en el puerto 3000 y Nginx en el 80. Nginx sirve el frontend compilado y manda `/api/` y `/uploads/` (las fotos) a la API, así que el navegador solo habla con el puerto 80.

Las fotos que suben los usuarios se guardan en `backend/uploads/`. Esa carpeta no está en Git: `git pull` no la toca, pero si se borra el repo del servidor se pierden las fotos.

### 1. Instancia y dependencias (una sola vez)

En OCI, la Security List de la instancia debe tener abiertos los puertos **22** (SSH) y **80** (HTTP).

```bash
ssh -i ~/.ssh/<llave_privada> <usuario>@150.136.252.63   # usuario de la imagen (por ejemplo, rocky u opc)

# Git y Nginx (Rocky Linux)
sudo dnf install -y git nginx
# Node 20 (NodeSource o nvm) y MongoDB Community (repositorio oficial de MongoDB)
sudo npm install -g pm2
sudo systemctl enable --now mongod nginx

# Firewall del sistema (además de la Security List de OCI)
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
```

### 2. Código, `.env` y datos

```bash
git clone https://github.com/MiguelAm14/roomies-laguna.git
cd roomies-laguna/backend
npm ci
cp .env.example .env
nano .env      # JWT_SECRET largo y aleatorio (openssl rand -hex 32) y CORS_ORIGIN=http://23130563.fs1.jcarlos19.com
npm run seed

cd ../frontend
npm ci
cp .env.example .env    # VITE_API_URL=/api
npm run build
sudo cp -r dist/* /usr/share/nginx/html/
```

### 3. API con PM2

Se arranca **desde `backend/`** para que lea su `.env`:

```bash
cd ~/roomies-laguna/backend
pm2 start src/server.js --name api
pm2 save
pm2 startup     # muestra un comando con sudo: copiarlo y correrlo para que arranque solo al reiniciar
pm2 status
```

### 4. Nginx

`/etc/nginx/conf.d/roomies.conf`:

```nginx
server {
    listen 80;
    server_name 23130563.fs1.jcarlos19.com 150.136.252.63;
    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header Authorization $http_authorization;
        client_max_body_size 10M;   # hasta 3 fotos de 2 MB (por defecto Nginx solo acepta 1 MB)
    }

    location /uploads/ {             # fotos de los avisos
        proxy_pass http://127.0.0.1:3000;
    }

    location / {
        try_files $uri /index.html;   # React Router: cualquier ruta carga la app
    }
}
```

```bash
sudo nginx -t
sudo systemctl reload nginx
# Si Nginx responde 502 porque SELinux no lo deja conectarse a la API:
sudo setsebool -P httpd_can_network_connect 1
```

Comprobar: `curl http://23130563.fs1.jcarlos19.com/api/health` → `{"status":"ok"}`, y abrir el dominio en el navegador. Para las fotos: publicar un aviso con una foto y ver que aparece en su detalle (si Nginx responde `413`, falta `client_max_body_size`).

### Actualizar el servidor (redeploy)

Cada vez que se une algo a `main`:

```bash
cd ~/roomies-laguna
git pull
cd backend && npm ci && pm2 restart api
cd ../frontend && npm ci && npm run build
sudo cp -r dist/* /usr/share/nginx/html/
```
También puedes ejecutar el script automatizado en la raíz del proyecto (`~/roomies-laguna/deploy.sh`), que corre estos comandos junto con `restorecon` y `systemctl reload nginx`.

### Si el puerto 80 no responde

Mientras se arregla la Security List o el firewall, se puede abrir la app con un túnel SSH desde la computadora local:

```bash
ssh -i ~/.ssh/<llave_privada> -L 8080:localhost:80 <usuario>@150.136.252.63
```

y entrar a `http://localhost:8080`.

## Estructura

```text
backend/src/    app.js, server.js, seed.js, config/, routes/, controllers/, models/, middleware/, utils/
frontend/src/   components/, pages/, services/api.js, context/, constants/, utils/
docs/           requisitos, contrato de la API, guía de UI y bitácora del proyecto
```

## Equipo

|Número de control | Integrante  | Qué hizo |
|---|---|---|
|23130551| Miguel Alvarez Mallen | Backend (modelos, auth con JWT, CRUD de avisos con filtros y búsqueda sin acentos, sugerencias, roles, fotos con multer y guardados), frontend (páginas, componentes y estilos), script seed, configuración por `.env` y este README |
|23130563| Carlos Jonathan Montoya Gonzalez | Integración y despliegue: instancia en Oracle Cloud, MongoDB, Node, PM2, Nginx, dominio, srcipt de `deploy.sh` y colección de API en Postman |
