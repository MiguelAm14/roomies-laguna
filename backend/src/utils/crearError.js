// En un controlador: throw crearError(404, "Aviso no encontrado");
export function crearError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
