import { useContext } from "react";
import { Navigate, useLocation } from "react-router";
import { AuthContext } from "../context/AuthContext.jsx";

// Sin sesión → /login (y al entrar regresa a esta página). Con soloAdmin y sin ser admin → /
function RutaProtegida({ children, soloAdmin = false }) {
  const { usuario } = useContext(AuthContext);
  const location = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }
  if (soloAdmin && usuario.rol !== "admin") {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default RutaProtegida;
