import "dotenv/config"; // carga el .env antes de importar app.js
import app from "./app.js";
import { conectarDB } from "./config/db.js";

// Sin estas variables la API no puede funcionar: se detiene con un mensaje claro
for (const nombre of ["MONGODB_URI", "JWT_SECRET"]) {
  if (!process.env[nombre]) {
    console.error(`Falta la variable ${nombre} en backend/.env (copia .env.example a .env)`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 3000;

await conectarDB();
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
