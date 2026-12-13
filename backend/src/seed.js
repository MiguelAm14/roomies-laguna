import "dotenv/config";
import { rm } from "node:fs/promises";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { conectarDB } from "./config/db.js";
import Usuario from "./models/Usuario.js";
import Aviso from "./models/Aviso.js";

// Cuentas de demo (no son contraseñas reales; están en el README)
const USUARIOS = [
  { nombre: "Admin Roomies", email: "admin@roomies.mx", password: "admin123", rol: "admin" },
  { nombre: "Usuario Demo", email: "usuario@roomies.mx", password: "usuario123", rol: "usuario" },
  // Sin avisos: para probar la app como alguien que solo busca
  { nombre: "Usuario Nuevo", email: "nuevo@roomies.mx", password: "nuevo123", rol: "usuario" },
];

const AVISOS = [
  {
    titulo: "Cuarto amueblado cerca del ITL",
    descripcion: "Cuarto con cama, escritorio y closet. Ambiente tranquilo, a 5 minutos del Tec.",
    tipo: "Cuarto",
    municipio: "Torreón",
    colonia: "Tecnológico",
    renta: 2800,
    amueblado: true,
    etiquetas: ["Ideal para estudiantes", "Cerca de universidad", "Internet incluido"],
    telefono: "8710000001",
  },
  {
    titulo: "Depa 2 recámaras",
    descripcion: "Departamento de 2 recámaras, sala, cocina y cochera para un auto.",
    tipo: "Departamento",
    municipio: "Gómez Palacio",
    colonia: "Centro",
    renta: 5500,
    etiquetas: ["Céntrico", "Estacionamiento"],
    telefono: "8710000002",
  },
  {
    titulo: "Cuarto en casa compartida",
    descripcion: "Cuarto amueblado en casa con otras dos estudiantes. Cocina y sala compartidas.",
    tipo: "Cuarto compartido",
    municipio: "Torreón",
    colonia: "Torreón Jardín",
    renta: 3000,
    amueblado: true,
    etiquetas: ["Solo mujeres", "Buena zona", "Parques cercanos"],
    telefono: "8710000003",
  },
  {
    titulo: "Cuarto para estudiante",
    descripcion: "Cuarto sencillo con entrada independiente. Se aceptan mascotas pequeñas.",
    tipo: "Cuarto",
    municipio: "Lerdo",
    colonia: "Centro",
    renta: 2000,
    etiquetas: ["Pet friendly", "Transporte cercano"],
    telefono: "8710000004",
  },
  {
    titulo: "Depa de 2 recámaras",
    descripcion: "Departamento en planta baja con patio. Cerca de la plaza del ejido.",
    tipo: "Departamento",
    municipio: "Matamoros",
    colonia: "El Coyote",
    renta: 4200,
    etiquetas: ["Estacionamiento", "Parques cercanos"],
    telefono: "8710000005",
  },
  {
    titulo: "Cuarto con baño propio",
    descripcion: "Cuarto con baño propio. Agua, luz e internet incluidos en la renta.",
    tipo: "Cuarto",
    municipio: "Francisco I. Madero",
    colonia: "Centro",
    renta: 1800,
    etiquetas: ["Baño propio", "Servicios incluidos"],
    telefono: "8710000006",
    disponible: false, // Rentado: no debe salir en el listado
  },
];

// Crea el usuario si no existe o lo actualiza si ya existe (busca por correo)
async function guardarUsuario({ nombre, email, password, rol }) {
  const hash = await bcrypt.hash(password, 10); // igual que en el registro
  await Usuario.updateOne({ email }, { nombre, password: hash, rol }, { upsert: true, runValidators: true });
  return Usuario.findOne({ email });
}

await conectarDB();

const usuarios = [];
for (const datos of USUARIOS) {
  usuarios.push(await guardarUsuario(datos));
}
const usuarioDemo = usuarios[1];
const usuarioNuevo = usuarios[2];

// Se borran los avisos de los dos usuarios de prueba (así "nuevo" vuelve a quedar sin avisos);
// los de otros usuarios no se tocan. Si tenían fotos, se borran también ("/uploads/x.jpg" → "uploads/x.jpg").
const deUsuariosDePrueba = { creadoPor: { $in: [usuarioDemo._id, usuarioNuevo._id] } };
const anteriores = await Aviso.find(deUsuariosDePrueba);
for (const aviso of anteriores) {
  for (const ruta of aviso.imagenes) {
    await rm(ruta.slice(1), { force: true });
  }
}
await Aviso.deleteMany(deUsuariosDePrueba);
await Aviso.insertMany(AVISOS.map((aviso) => ({ ...aviso, creadoPor: usuarioDemo._id })));

console.log(`Seed listo: ${usuarios.length} usuarios y ${AVISOS.length} avisos de prueba`);
await mongoose.disconnect();
