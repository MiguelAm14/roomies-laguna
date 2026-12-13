import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import avisoRoutes from "./routes/avisoRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/uploads", express.static("uploads")); // fotos de los avisos (nivel 3)
app.use("/api/auth", authRoutes);
app.use("/api/avisos", avisoRoutes);
app.use("/api/usuarios", usuarioRoutes);

app.use(notFound); // 404 de rutas
app.use(errorHandler); // siempre al final

export default app;
