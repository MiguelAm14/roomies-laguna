import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { obtenerAvisos } from "../services/api.js";
import FiltrosAvisos from "../components/FiltrosAvisos.jsx";
import TarjetaAviso from "../components/TarjetaAviso.jsx";
import "./Inicio.css";

function Inicio() {
  const navigate = useNavigate();
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function cargar() {
      try {
        const todos = await obtenerAvisos({});
        setAvisos(todos.slice(0, 6)); // ya vienen del más reciente al más viejo
      } catch {
        setError(true);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  // El buscador solo arma la URL; el listado hace la búsqueda
  function buscar(filtros) {
    navigate(`/avisos?${filtros}`);
  }

  return (
    <>
      <h1>Cuartos y roomies en La Laguna</h1>
      <FiltrosAvisos valores={new URLSearchParams()} onBuscar={buscar} />

      <div className="inicio-titulo">
        <h2>Avisos recientes</h2>
        <Link to="/avisos">Ver todos los avisos</Link>
      </div>

      {cargando && <p>Cargando avisos…</p>}
      {!cargando && error && (
        <div className="recuadro-error">
          <p>No pudimos cargar los avisos. Revisa tu conexión e intenta de nuevo.</p>
        </div>
      )}
      {!cargando && !error && avisos.length === 0 && <p>Todavía no hay avisos publicados.</p>}
      {!cargando && !error && avisos.length > 0 && (
        <ul className="avisos">
          {avisos.map((aviso) => (
            <li key={aviso._id}>
              <TarjetaAviso aviso={aviso} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default Inicio;
