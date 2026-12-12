import { Router } from "express";
import { registrar, iniciarSesion } from "../controllers/authController.js";

const router = Router();

router.post("/register", registrar);
router.post("/login", iniciarSesion);

export default router;
