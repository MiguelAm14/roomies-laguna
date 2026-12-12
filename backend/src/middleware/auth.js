import jwt from "jsonwebtoken";
import { crearError } from "../utils/crearError.js";

// Lee "Authorization: Bearer <token>" y deja req.usuario = { id, rol }
export function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization || "").split(" ");
  if (tipo !== "Bearer" || !token) {
    throw crearError(401, "Inicia sesión para continuar");
  }

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: datos.id, rol: datos.rol };
  } catch {
    throw crearError(401, "Tu sesión expiró. Vuelve a entrar");
  }

  next();
}

// Va después de verificarToken
export function soloAdmin(req, res, next) {
  if (req.usuario.rol !== "admin") {
    throw crearError(403, "Solo un administrador puede hacer esto");
  }
  next();
}
