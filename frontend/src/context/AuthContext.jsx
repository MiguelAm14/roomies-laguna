import { createContext, useState } from "react";

// El contexto y su Provider van juntos para tener todo en un archivo.
// Esa regla solo afecta la recarga en caliente de Vite en desarrollo.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

// Lee el usuario guardado al recargar la página
function usuarioGuardado() {
  const texto = localStorage.getItem("usuario");
  return texto ? JSON.parse(texto) : null;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(usuarioGuardado);

  // El token lo lee services/api.js directo de localStorage
  function login(token, usuarioNuevo) {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuarioNuevo));
    setUsuario(usuarioNuevo);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  // Lista de ids de avisos guardados, para pintar el botón "Guardar" / "Quitar de guardados"
  function actualizarGuardados(guardados) {
    const usuarioNuevo = { ...usuario, guardados };
    localStorage.setItem("usuario", JSON.stringify(usuarioNuevo));
    setUsuario(usuarioNuevo);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, actualizarGuardados }}>{children}</AuthContext.Provider>
  );
}
