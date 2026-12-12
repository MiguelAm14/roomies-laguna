import { crearError } from "../utils/crearError.js";

export function notFound(req, res, next) {
  next(crearError(404, "Ruta no encontrada"));
}
