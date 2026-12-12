import Usuario from "../models/Usuario.js";
import { crearError } from "../utils/crearError.js";

export async function obtenerUsuarios(req, res) {
  const usuarios = await Usuario.find().select("nombre email rol createdAt").sort({ nombre: 1 });
  res.json(usuarios);
}

export async function cambiarRol(req, res) {
  const { rol } = req.body || {};
  if (rol !== "usuario" && rol !== "admin") {
    throw crearError(400, "El rol no es válido");
  }
  // Evita que el único admin se quite el rol por error
  if (req.params.id === req.usuario.id) {
    throw crearError(400, "No puedes cambiar tu propio rol");
  }

  const usuario = await Usuario.findById(req.params.id);
  if (!usuario) throw crearError(404, "Usuario no encontrado");

  usuario.rol = rol;
  await usuario.save();

  res.json(usuario);
}
