import mongoose from "mongoose";
import { MUNICIPIOS, TIPOS, ETIQUETAS } from "../config/catalogos.js";

const avisoSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, "Escribe un título"],
      trim: true,
      maxlength: [100, "El título no puede pasar de 100 caracteres"],
    },
    descripcion: {
      type: String,
      required: [true, "Escribe una descripción"],
      trim: true,
      maxlength: [1000, "La descripción no puede pasar de 1000 caracteres"],
    },
    tipo: {
      type: String,
      required: [true, "Elige un tipo"],
      enum: { values: TIPOS, message: "Elige un tipo de la lista" },
    },
    municipio: {
      type: String,
      required: [true, "Elige un municipio"],
      enum: { values: MUNICIPIOS, message: "Elige un municipio de la lista" },
    },
    // Colonia o localidad (ej. "Tecnológico", "El Coyote")
    colonia: { type: String, required: [true, "Escribe la colonia o localidad"], trim: true },
    renta: {
      type: Number,
      cast: "La renta debe ser un número",
      required: [true, "Escribe la renta"],
      min: [0, "La renta no puede ser negativa"],
    },
    amueblado: { type: Boolean, default: false, cast: "Amueblado debe ser sí o no" },
    etiquetas: [
      { type: String, enum: { values: ETIQUETAS, message: "Elige características de la lista" } },
    ],
    // WhatsApp; no sale en las consultas a menos que se pida con .select("+telefono")
    telefono: {
      type: String,
      required: [true, "Escribe tu WhatsApp"],
      match: [/^\d{10}$/, "El WhatsApp debe tener 10 dígitos"],
      select: false,
    },
    imagenes: [{ type: String }], // rutas /uploads/... (nivel 3)
    disponible: { type: Boolean, default: true }, // false = Rentado
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Aviso", avisoSchema);
