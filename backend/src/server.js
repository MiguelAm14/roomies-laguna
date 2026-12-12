import "dotenv/config"; // carga el .env antes de importar app.js
import app from "./app.js";
import { conectarDB } from "./config/db.js";

const PORT = process.env.PORT || 3000;

await conectarDB();
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
