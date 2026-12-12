import { Router } from "express";
import {
  obtenerAvisos,
  obtenerSugerencias,
  obtenerMisAvisos,
  obtenerAviso,
  obtenerContacto,
  crearAviso,
  actualizarAviso,
  cambiarDisponible,
  eliminarAviso,
} from "../controllers/avisoController.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";

const router = Router();

// Las rutas fijas (/sugerencias, /mios) van antes de /:id; si no, Express las toma como un id
router.get("/", obtenerAvisos);
router.get("/sugerencias", obtenerSugerencias);
router.get("/mios", verificarToken, obtenerMisAvisos);
router.get("/:id", obtenerAviso);
router.get("/:id/contacto", verificarToken, obtenerContacto);
router.post("/", verificarToken, crearAviso);
router.put("/:id", verificarToken, actualizarAviso);
router.patch("/:id/disponible", verificarToken, cambiarDisponible);
router.delete("/:id", verificarToken, soloAdmin, eliminarAviso);

export default router;
