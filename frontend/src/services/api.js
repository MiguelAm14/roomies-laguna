const API_URL = import.meta.env.VITE_API_URL;

async function pedir(ruta, opciones = {}) {
  const token = localStorage.getItem("token");
  const headers = {};
  // Con fotos (FormData, nivel 3) el navegador pone su propio Content-Type
  if (!(opciones.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const respuesta = await fetch(API_URL + ruta, { ...opciones, headers });
  // Si el servidor no responde JSON (por ejemplo, un error de Nginx), queda vacío
  const datos = await respuesta.json().catch(() => ({}));

  // Sesión vencida o inválida: se borra y se manda a iniciar sesión.
  // Solo si se mandó token; un login con contraseña incorrecta también da 401.
  if (respuesta.status === 401 && token) {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/login";
  }

  if (!respuesta.ok) {
    const error = new Error(datos.error?.message || "No pudimos conectar con el servidor.");
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}

const enviar = (metodo, cuerpo) => ({ method: metodo, body: JSON.stringify(cuerpo) });

// Auth
export const registrar = (datos) => pedir("/auth/register", enviar("POST", datos));
export const iniciarSesion = (datos) => pedir("/auth/login", enviar("POST", datos));

// Avisos
export const obtenerAvisos = (filtros) => pedir(`/avisos?${new URLSearchParams(filtros)}`);
export const obtenerSugerencias = (q) => pedir(`/avisos/sugerencias?${new URLSearchParams({ q })}`);
export const obtenerMisAvisos = () => pedir("/avisos/mios");
export const obtenerAviso = (id) => pedir(`/avisos/${id}`);
export const obtenerContacto = (id) => pedir(`/avisos/${id}/contacto`);
// Publicar siempre manda FormData porque puede llevar fotos
export const crearAviso = (formulario) => pedir("/avisos", { method: "POST", body: formulario });
export const editarAviso = (id, aviso) => pedir(`/avisos/${id}`, enviar("PUT", aviso));
export const cambiarDisponible = (id, disponible) =>
  pedir(`/avisos/${id}/disponible`, enviar("PATCH", { disponible }));
export const eliminarAviso = (id) => pedir(`/avisos/${id}`, { method: "DELETE" });

// Guardados (nivel 3)
export const obtenerGuardados = () => pedir("/avisos/guardados");
export const alternarGuardado = (id) => pedir(`/avisos/${id}/guardar`, { method: "POST" });

// Usuarios (admin)
export const obtenerUsuarios = () => pedir("/usuarios");
export const cambiarRol = (id, rol) => pedir(`/usuarios/${id}/rol`, enviar("PATCH", { rol }));
