import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: [true, "Escribe tu nombre"], trim: true },
    email: {
      type: String,
      required: [true, "Escribe tu correo"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Escribe un correo válido"],
    },
    // Hash de bcrypt; en el login se pide con .select("+password")
    password: { type: String, required: [true, "Escribe una contraseña"], select: false },
    rol: { type: String, enum: ["usuario", "admin"], default: "usuario" },
    guardados: [{ type: mongoose.Schema.Types.ObjectId, ref: "Aviso" }], // nivel 3
  },
  { timestamps: true }
);

export default mongoose.model("Usuario", usuarioSchema);
