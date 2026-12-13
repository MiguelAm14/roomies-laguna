import { mkdir, writeFile, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import Aviso from "../models/Aviso.js";
import Usuario from "../models/Usuario.js";
import { MUNICIPIOS } from "../config/catalogos.js";
import { crearError } from "../utils/crearError.js";
import { regexSinAcentos } from "../utils/regexSinAcentos.js";

// Carpeta relativa a backend/ (la API siempre se arranca desde ahí)
const CARPETA_UPLOADS = "uploads";
const EXTENSIONES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

// Escribe en disco las fotos que multer dejó en memoria y regresa sus rutas públicas
async function guardarImagenes(archivos = []) {
  if (archivos.length === 0) return [];
  await mkdir(CARPETA_UPLOADS, { recursive: true });

  const rutas = [];
  for (const archivo of archivos) {
    // Nombre al azar con la extensión según su tipo (no se usa el nombre que mandó el usuario)
    const nombre = `${randomUUID()}${EXTENSIONES[archivo.mimetype]}`;
    await writeFile(`${CARPETA_UPLOADS}/${nombre}`, archivo.buffer);
    rutas.push(`/uploads/${nombre}`);
  }
  return rutas;
}

// Con fotos, el formulario llega como multipart y etiquetas viene como texto: "Pet friendly,Céntrico"
function leerEtiquetas(etiquetas) {
  if (typeof etiquetas === "string") {
    return etiquetas.split(",").filter((etiqueta) => etiqueta !== "");
  }
  return etiquetas;
}

// "relevancia" ordena primero por fecha y luego, en JavaScript, por etiquetas coincidentes
const ORDENES = {
  recientes: { createdAt: -1 },
  precio_asc: { renta: 1 },
  precio_desc: { renta: -1 },
  relevancia: { createdAt: -1 },
};

export async function obtenerAvisos(req, res) {
  const { q, municipio, colonia, tipo, rentaMin, rentaMax, amueblado, etiquetas } = req.query;

  let orden = req.query.orden;
  if (!orden) {
    orden = etiquetas ? "relevancia" : "recientes";
  }
  if (!Object.hasOwn(ORDENES, orden)) {
    throw crearError(400, "El orden no es válido");
  }

  const filtro = { disponible: true };

  if (q) {
    const regex = regexSinAcentos(String(q));
    filtro.$or = [{ titulo: regex }, { descripcion: regex }, { colonia: regex }];
  }
  if (municipio) filtro.municipio = municipio;
  if (colonia) filtro.colonia = regexSinAcentos(String(colonia));
  if (tipo) filtro.tipo = tipo;

  if (rentaMin || rentaMax) {
    filtro.renta = {};
    if (rentaMin) {
      if (isNaN(Number(rentaMin))) throw crearError(400, "La renta mínima debe ser un número");
      filtro.renta.$gte = Number(rentaMin);
    }
    if (rentaMax) {
      if (isNaN(Number(rentaMax))) throw crearError(400, "La renta máxima debe ser un número");
      filtro.renta.$lte = Number(rentaMax);
    }
  }

  if (amueblado === "true") filtro.amueblado = true;
  if (amueblado === "false") filtro.amueblado = false;

  let listaEtiquetas = [];
  if (etiquetas) {
    listaEtiquetas = String(etiquetas).split(",").map((etiqueta) => etiqueta.trim());
    filtro.etiquetas = { $in: listaEtiquetas }; // al menos una
  }

  const avisos = await Aviso.find(filtro).sort(ORDENES[orden]).populate("creadoPor", "nombre");

  if (orden === "relevancia") {
    const coincidencias = (aviso) => aviso.etiquetas.filter((e) => listaEtiquetas.includes(e)).length;
    // sort de JavaScript es estable: en empate se queda el orden por fecha
    avisos.sort((a, b) => coincidencias(b) - coincidencias(a));
  }

  res.json(avisos);
}

// Para el campo "¿Qué buscas?": primero municipios, luego colonias de avisos disponibles (máximo 6)
export async function obtenerSugerencias(req, res) {
  const q = String(req.query.q || "").trim();
  if (q.length < 3) return res.json([]);

  const regex = regexSinAcentos(q);
  const sugerencias = MUNICIPIOS.filter((municipio) => regex.test(municipio)).map((municipio) => ({
    tipo: "municipio",
    texto: municipio,
  }));

  const avisos = await Aviso.find({ colonia: regex, disponible: true }).select("colonia municipio").limit(50);
  const yaAgregadas = new Set();
  for (const aviso of avisos) {
    const clave = `${aviso.colonia}|${aviso.municipio}`;
    if (!yaAgregadas.has(clave)) {
      yaAgregadas.add(clave);
      sugerencias.push({ tipo: "colonia", texto: aviso.colonia, municipio: aviso.municipio });
    }
  }

  res.json(sugerencias.slice(0, 6));
}

// Avisos del usuario actual, incluidos los rentados y con su teléfono
export async function obtenerMisAvisos(req, res) {
  const avisos = await Aviso.find({ creadoPor: req.usuario.id })
    .select("+telefono")
    .sort({ createdAt: -1 })
    .populate("creadoPor", "nombre");
  res.json(avisos);
}

export async function obtenerAviso(req, res) {
  const aviso = await Aviso.findById(req.params.id).populate("creadoPor", "nombre");
  if (!aviso) throw crearError(404, "Aviso no encontrado");
  res.json(aviso);
}

export async function obtenerContacto(req, res) {
  const aviso = await Aviso.findById(req.params.id).select("+telefono");
  if (!aviso) throw crearError(404, "Aviso no encontrado");
  res.json({ telefono: aviso.telefono });
}

export async function crearAviso(req, res) {
  // Solo los campos editables: creadoPor sale del token y disponible inicia en true
  const { titulo, descripcion, tipo, municipio, colonia, renta, amueblado, etiquetas, telefono } = req.body || {};

  const aviso = new Aviso({
    titulo,
    descripcion,
    tipo,
    municipio,
    colonia,
    renta,
    amueblado,
    etiquetas: leerEtiquetas(etiquetas),
    telefono,
    creadoPor: req.usuario.id,
  });

  // Primero se valida: si algo está mal, no se guarda ninguna foto
  await aviso.validate();
  aviso.imagenes = await guardarImagenes(req.files);
  await aviso.save();

  res.status(201).json(aviso);
}

export async function actualizarAviso(req, res) {
  const aviso = await Aviso.findById(req.params.id);
  if (!aviso) throw crearError(404, "Aviso no encontrado");
  if (aviso.creadoPor.toString() !== req.usuario.id) {
    throw crearError(403, "No puedes editar un aviso que no es tuyo");
  }

  const { titulo, descripcion, tipo, municipio, colonia, renta, amueblado, etiquetas, telefono } = req.body || {};

  // PUT reemplaza todos los campos editables; los opcionales vuelven a su valor por defecto
  aviso.set({
    titulo,
    descripcion,
    tipo,
    municipio,
    colonia,
    renta,
    amueblado: amueblado ?? false,
    etiquetas: etiquetas ?? [],
    telefono,
  });
  await aviso.save();

  res.json(aviso);
}

// false = Rentado (deja de salir en el listado público)
export async function cambiarDisponible(req, res) {
  const { disponible } = req.body || {};
  if (typeof disponible !== "boolean") {
    throw crearError(400, "Disponible debe ser true o false");
  }

  const aviso = await Aviso.findById(req.params.id);
  if (!aviso) throw crearError(404, "Aviso no encontrado");
  if (aviso.creadoPor.toString() !== req.usuario.id) {
    throw crearError(403, "No puedes cambiar un aviso que no es tuyo");
  }

  aviso.disponible = disponible;
  await aviso.save();

  res.json(aviso);
}

export async function eliminarAviso(req, res) {
  const aviso = await Aviso.findByIdAndDelete(req.params.id);
  if (!aviso) throw crearError(404, "Aviso no encontrado");

  // También se borran sus fotos ("/uploads/x.jpg" → "uploads/x.jpg"); force: no falla si ya no existe
  for (const ruta of aviso.imagenes) {
    await rm(ruta.slice(1), { force: true });
  }

  res.json({ message: "Aviso eliminado" });
}

// Interruptor: si el aviso no estaba guardado lo agrega; si ya estaba, lo quita
export async function alternarGuardado(req, res) {
  const aviso = await Aviso.findById(req.params.id);
  if (!aviso) throw crearError(404, "Aviso no encontrado");

  const usuario = await Usuario.findById(req.usuario.id);
  const yaEstaba = usuario.guardados.some((id) => id.toString() === req.params.id);
  if (yaEstaba) {
    usuario.guardados.pull(aviso._id);
  } else {
    usuario.guardados.push(aviso._id);
  }
  await usuario.save();

  res.json({ guardado: !yaEstaba });
}

// Avisos guardados, incluidos los rentados. Los que el admin eliminó ya no existen y populate los quita.
export async function obtenerGuardados(req, res) {
  const usuario = await Usuario.findById(req.usuario.id).populate({
    path: "guardados",
    populate: { path: "creadoPor", select: "nombre" },
  });
  res.json(usuario.guardados.reverse()); // el último que guardó, primero
}
