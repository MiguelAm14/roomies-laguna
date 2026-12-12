import Aviso from "../models/Aviso.js";
import { MUNICIPIOS } from "../config/catalogos.js";
import { crearError } from "../utils/crearError.js";
import { regexSinAcentos } from "../utils/regexSinAcentos.js";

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

  const aviso = await Aviso.create({
    titulo,
    descripcion,
    tipo,
    municipio,
    colonia,
    renta,
    amueblado,
    etiquetas,
    telefono,
    creadoPor: req.usuario.id,
  });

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
  res.json({ message: "Aviso eliminado" });
}
