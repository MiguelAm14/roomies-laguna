import { Router } from "express";
import {
  obtenerAvisos,
  obtenerAviso,
  crearAviso,
  actualizarAviso,
  eliminarAviso,
} from "../controllers/avisoController.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";

const router = Router();

// Las rutas fijas (/mios, /sugerencias, /guardados) van antes de /:id
router.get("/", obtenerAvisos);
router.get("/:id", obtenerAviso);
router.post("/", verificarToken, crearAviso);
router.put("/:id", verificarToken, actualizarAviso);
router.delete("/:id", verificarToken, soloAdmin, eliminarAviso);

export default router;
