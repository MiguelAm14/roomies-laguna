import { Router } from "express";
import {
  obtenerAvisos,
  obtenerSugerencias,
  obtenerMisAvisos,
  obtenerGuardados,
  obtenerAviso,
  obtenerContacto,
  crearAviso,
  actualizarAviso,
  cambiarDisponible,
  eliminarAviso,
  alternarGuardado,
} from "../controllers/avisoController.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";
import { subirImagenes } from "../middleware/upload.js";

const router = Router();

// Las rutas fijas (/sugerencias, /mios, /guardados) van antes de /:id; si no, Express las toma como un id
router.get("/", obtenerAvisos);
router.get("/sugerencias", obtenerSugerencias);
router.get("/mios", verificarToken, obtenerMisAvisos);
router.get("/guardados", verificarToken, obtenerGuardados);
router.get("/:id", obtenerAviso);
router.get("/:id/contacto", verificarToken, obtenerContacto);
router.post("/", verificarToken, subirImagenes, crearAviso);
router.put("/:id", verificarToken, actualizarAviso);
router.patch("/:id/disponible", verificarToken, cambiarDisponible);
router.post("/:id/guardar", verificarToken, alternarGuardado);
router.delete("/:id", verificarToken, soloAdmin, eliminarAviso);

export default router;
