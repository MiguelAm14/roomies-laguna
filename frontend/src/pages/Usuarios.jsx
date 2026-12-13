import { useContext, useEffect, useState } from "react";
import { obtenerUsuarios, cambiarRol } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";
import "./Usuarios.css";

function Usuarios() {
  const { usuario: yo } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cambiando, setCambiando] = useState(""); // id del usuario que se está cambiando
  const [errorAccion, setErrorAccion] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        setUsuarios(await obtenerUsuarios());
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  async function alternarRol(usuario) {
    const rolNuevo = usuario.rol === "admin" ? "usuario" : "admin";
    setCambiando(usuario._id);
    setErrorAccion("");
    try {
      const actualizado = await cambiarRol(usuario._id, rolNuevo);
      setUsuarios(usuarios.map((actual) => (actual._id === usuario._id ? { ...actual, rol: actualizado.rol } : actual)));
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setCambiando("");
    }
  }

  return (
    <>
      <h1>Usuarios</h1>
      <p className="usuarios-nota">El cambio de rol se aplica cuando esa persona vuelve a entrar.</p>

      {cargando && <p>Cargando usuarios…</p>}
      {!cargando && error && (
        <div className="recuadro-error">
          <p>{error}</p>
        </div>
      )}
      {errorAccion && <p className="error-campo">{errorAccion}</p>}

      {!cargando && !error && (
        <table className="usuarios">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>
                <span className="usuarios-oculto">Acción</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario._id}>
                <td className="usuarios-nombre">{usuario.nombre}</td>
                <td className="usuarios-correo">{usuario.email}</td>
                <td>
                  {usuario.rol === "admin" ? <span className="usuarios-admin">Admin</span> : "Usuario"}
                </td>
                <td className="usuarios-accion">
                  {/* Nadie puede cambiar su propio rol (la API también lo impide) */}
                  {usuario._id === yo._id ? (
                    "Tu cuenta"
                  ) : (
                    <button
                      type="button"
                      className="boton boton-secundario"
                      onClick={() => alternarRol(usuario)}
                      disabled={cambiando === usuario._id}
                    >
                      {usuario.rol === "admin" ? "Quitar admin" : "Hacer admin"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default Usuarios;
