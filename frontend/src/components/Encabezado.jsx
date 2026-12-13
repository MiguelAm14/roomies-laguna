import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { AuthContext } from "../context/AuthContext.jsx";
import "./Encabezado.css";

function Encabezado() {
  const { usuario, logout } = useContext(AuthContext);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  function salir() {
    logout();
    cerrarMenu();
    navigate("/");
  }

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-barra">
        <Link to="/" className="encabezado-logo" onClick={cerrarMenu}>
          roomies<span>laguna</span>
        </Link>

        <button
          type="button"
          className="encabezado-menu-boton"
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M2 5h18M2 11h18M2 17h18" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>

        <nav className={menuAbierto ? "encabezado-nav abierto" : "encabezado-nav"}>
          <div className="encabezado-enlaces">
            {/* end: solo se marca en /avisos, no en /avisos/nuevo ni en un detalle */}
            <NavLink to="/avisos" end className="encabezado-enlace" onClick={cerrarMenu}>
              Buscar
            </NavLink>
            {usuario && (
              <NavLink to="/mis-avisos" className="encabezado-enlace" onClick={cerrarMenu}>
                Mis avisos
              </NavLink>
            )}
            {usuario && (
              <NavLink to="/guardados" className="encabezado-enlace" onClick={cerrarMenu}>
                Guardados
              </NavLink>
            )}
            {usuario?.rol === "admin" && (
              <NavLink to="/admin/usuarios" className="encabezado-enlace" onClick={cerrarMenu}>
                Usuarios
              </NavLink>
            )}
          </div>

          <div className="encabezado-sesion">
            {usuario ? (
              <>
                <span className="encabezado-nombre">{usuario.nombre}</span>
                <button type="button" className="encabezado-salir" onClick={salir}>
                  Salir
                </button>
              </>
            ) : (
              <NavLink to="/login" className="encabezado-enlace" onClick={cerrarMenu}>
                Entrar
              </NavLink>
            )}
            {/* Sin sesión, RutaProtegida lo manda a /login */}
            <Link to="/avisos/nuevo" className="boton boton-principal" onClick={cerrarMenu}>
              Publicar aviso
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Encabezado;
