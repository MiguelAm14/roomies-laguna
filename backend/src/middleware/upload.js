import multer from "multer";
import { crearError } from "../utils/crearError.js";

const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];

// Las fotos quedan en memoria (req.files[i].buffer); el controlador las guarda en disco
// solo si el aviso pasa la validación, así no quedan archivos sueltos de avisos que no se crearon.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 3 }, // 2 MB cada una, máximo 3
  fileFilter(req, file, cb) {
    if (TIPOS_PERMITIDOS.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(crearError(400, "Las fotos deben ser JPG, PNG o WEBP"));
    }
  },
});

// Campo "imagenes" del formulario. Si la petición es JSON (sin fotos), multer no hace nada.
export const subirImagenes = upload.array("imagenes", 3);
