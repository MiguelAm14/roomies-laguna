// Express reconoce el manejador de errores porque recibe 4 parámetros (aunque no use next)
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)[0].message;
  }
  if (err.name === "CastError") {
    status = 400;
    message = "El id no es válido";
  }
  if (err.type === "entity.parse.failed") {
    message = "Los datos enviados no son un JSON válido";
  }
  if (err.code === 11000) {
    status = 409;
    message = "Ese correo ya tiene cuenta. Entra con tu contraseña.";
  }
  if (status === 500) {
    console.error(err);
    message = "Algo falló en el servidor. Intenta de nuevo.";
  }

  res.status(status).json({ error: { message } });
}
