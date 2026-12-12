import { Router } from "express";
import { obtenerUsuarios, cambiarRol } from "../controllers/usuarioController.js";
import { verificarToken, soloAdmin } from "../middleware/auth.js";

const router = Router();

// Todas las rutas de usuarios son solo para admin
router.use(verificarToken, soloAdmin);

router.get("/", obtenerUsuarios);
router.patch("/:id/rol", cambiarRol);

export default router;
