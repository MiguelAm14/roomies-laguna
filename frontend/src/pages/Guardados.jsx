import { useContext, useEffect, useState } from "react";
import { Link } from "react-router";
import { obtenerGuardados, alternarGuardado } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";
import TarjetaAviso from "../components/TarjetaAviso.jsx";
import "./MisAvisos.css"; // misma cuadrícula y acciones que Mis avisos

function Guardados() {
  const { actualizarGuardados } = useContext(AuthContext);
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [quitando, setQuitando] = useState(""); // id del aviso que se está quitando
  const [errorAccion, setErrorAccion] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        setAvisos(await obtenerGuardados());
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  async function quitar(id) {
    setQuitando(id);
    setErrorAccion("");
    try {
      await alternarGuardado(id); // estaba guardado, así que lo quita
      const restantes = avisos.filter((aviso) => aviso._id !== id);
      setAvisos(restantes);
      actualizarGuardados(restantes.map((aviso) => aviso._id));
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setQuitando("");
    }
  }

  return (
    <>
      <h1>Guardados</h1>

      {cargando && <p>Cargando avisos…</p>}
      {!cargando && error && (
        <div className="recuadro-error">
          <p>{error}</p>
        </div>
      )}
      {errorAccion && <p className="error-campo">{errorAccion}</p>}

      {!cargando && !error && avisos.length === 0 && (
        <div className="mis-avisos-vacio">
          <p>Aún no guardas avisos. Usa "Guardar" en los que te interesen.</p>
          <Link to="/avisos">Buscar cuartos</Link>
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
                  onClick={() => quitar(aviso._id)}
                  disabled={quitando === aviso._id}
                >
                  Quitar de guardados
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default Guardados;
