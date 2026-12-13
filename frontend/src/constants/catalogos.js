// Copia de backend/src/config/catalogos.js: si cambia allá, se cambia aquí
export const MUNICIPIOS = ["Torreón", "Gómez Palacio", "Lerdo", "Matamoros", "Francisco I. Madero"];

// Solo del frontend: para el enlace al mapa (hay municipios con el mismo nombre en otros estados)
export const ESTADO_POR_MUNICIPIO = {
  Torreón: "Coahuila",
  "Gómez Palacio": "Durango",
  Lerdo: "Durango",
  Matamoros: "Coahuila",
  "Francisco I. Madero": "Coahuila",
};

export const TIPOS = ["Cuarto", "Cuarto compartido", "Departamento", "Casa"];

export const ETIQUETAS = [
  "Pet friendly",
  "Ideal para estudiantes",
  "Cerca de universidad",
  "Solo mujeres",
  "Solo hombres",
  "Céntrico",
  "Buena zona",
  "Parques cercanos",
  "Hospitales cercanos",
  "Transporte cercano",
  "Internet incluido",
  "Servicios incluidos",
  "Baño propio",
  "Estacionamiento",
  "Lavandería",
];
