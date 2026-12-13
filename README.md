# Roomies Laguna — Hospedaje y roomies

Avisos de cuartos, departamentos y casas en renta en La Laguna (Torreón, Gómez Palacio, Lerdo, Matamoros y Francisco I. Madero).

- **Backend:** Node.js + Express 5 + MongoDB (Mongoose), autenticación con JWT.
- **Frontend:** React + Vite + React Router 7.
- **Producción:** Oracle Cloud (OCI) con PM2 y Nginx.

> Borrador: faltan la guía de despliegue en OCI, la lista de endpoints y quién hizo qué.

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

## Usuarios de prueba

Los crea `npm run seed`. Son cuentas de demo, no contraseñas reales.

El seed se puede correr varias veces: crea o actualiza estos 2 usuarios (busca por correo, no duplica) y vuelve a crear solo los avisos de `usuario@roomies.mx`. Los usuarios y avisos que haya creado otra gente no se tocan.

| Correo | Rol | Contraseña |
|---|---|---|
| `admin@roomies.mx` | admin | `admin123` |
| `usuario@roomies.mx` | usuario | `usuario123` |

## Scripts

| Dónde | Comando | Para qué |
|---|---|---|
| `backend/` | `npm run dev` | API con nodemon (puerto 3000) |
| `backend/` | `npm start` | API sin nodemon (la que usa PM2) |
| `backend/` | `npm run seed` | Crea o actualiza los usuarios y avisos de prueba |
| `frontend/` | `npm run dev` | Vite (puerto 5173) |
| `frontend/` | `npm run build` | Compila a `dist/` |
