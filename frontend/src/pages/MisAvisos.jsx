import { useEffect, useState } from "react";
import { Link } from "react-router";
import { obtenerMisAvisos, cambiarDisponible } from "../services/api.js";
import TarjetaAviso from "../components/TarjetaAviso.jsx";
import "./MisAvisos.css";

function MisAvisos() {
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [cambiando, setCambiando] = useState(""); // id del aviso que se está cambiando
  const [errorAccion, setErrorAccion] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        setAvisos(await obtenerMisAvisos());
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  // Rentado ↔ Disponible; al terminar se reemplaza ese aviso en la lista
  async function cambiarDisponibilidad(aviso) {
    setCambiando(aviso._id);
    setErrorAccion("");
    try {
      const actualizado = await cambiarDisponible(aviso._id, !aviso.disponible);
      setAvisos(avisos.map((actual) => (actual._id === aviso._id ? { ...actual, disponible: actualizado.disponible } : actual)));
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setCambiando("");
    }
  }

  return (
    <>
      <div className="mis-avisos-titulo">
        <h1>Mis avisos</h1>
        <Link to="/avisos/nuevo" className="boton boton-principal">
          Publicar aviso
        </Link>
      </div>

      {cargando && <p>Cargando avisos…</p>}
      {!cargando && error && (
        <div className="recuadro-error">
          <p>{error}</p>
        </div>
      )}
      {errorAccion && <p className="error-campo">{errorAccion}</p>}

      {!cargando && !error && avisos.length === 0 && (
        <div className="mis-avisos-vacio">
          <p>Todavía no publicas ningún aviso.</p>
          <Link to="/avisos/nuevo" className="boton boton-principal">
            Publicar aviso
          </Link>
        </div>
      )}

      {!cargando && !error && avisos.length > 0 && (
        <ul className="avisos">
          {avisos.map((aviso) => (
            <li key={aviso._id}>
              <TarjetaAviso aviso={aviso} />
              <div className="mis-avisos-acciones">
                <button
                  type="button"
                  className="boton boton-secundario"
                  onClick={() => cambiarDisponibilidad(aviso)}
                  disabled={cambiando === aviso._id}
                >
                  {aviso.disponible ? "Marcar como rentado" : "Marcar como disponible"}
                </button>
                <Link to={`/avisos/${aviso._id}/editar`} className="boton boton-secundario">
                  Editar
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default MisAvisos;
