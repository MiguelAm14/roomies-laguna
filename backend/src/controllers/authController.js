import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";
import { crearError } from "../utils/crearError.js";

// Respuesta de registro y login: token + usuario armado a mano (nunca incluye password)
function crearSesion(usuario) {
  const token = jwt.sign(
    { id: usuario._id.toString(), rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
  return {
    token,
    usuario: {
      _id: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
      guardados: usuario.guardados,
    },
  };
}

export async function registrar(req, res) {
  // En Express 5, req.body es undefined si la petición no trae JSON
  const { nombre, email, password } = req.body || {};

  if (!nombre || !email || !password) {
    throw crearError(400, "Escribe tu nombre, correo y contraseña");
  }
  if (String(password).length < 6) {
    throw crearError(400, "La contraseña debe tener al menos 6 caracteres");
  }

  // El rol no se lee del body: el registro siempre crea "usuario"
  const hash = await bcrypt.hash(String(password), 10);
  const usuario = await Usuario.create({ nombre, email, password: hash });

  res.status(201).json(crearSesion(usuario));
}

export async function iniciarSesion(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw crearError(400, "Escribe tu correo y contraseña");
  }

  // String() evita que manden un objeto como { "$ne": null } en lugar de un correo
  const usuario = await Usuario.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  const passwordCorrecto = usuario && (await bcrypt.compare(String(password), usuario.password));

  // Mismo mensaje si el correo no existe o si la contraseña está mal
  if (!passwordCorrecto) {
    throw crearError(401, "Credenciales incorrectas");
  }

  res.json(crearSesion(usuario));
}
