import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { obtenerAvisos } from "../services/api.js";
import FiltrosAvisos from "../components/FiltrosAvisos.jsx";
import TarjetaAviso from "../components/TarjetaAviso.jsx";
import "./Listado.css";

function Listado() {
  // Los filtros viven en la URL: /avisos?municipio=Torreón&rentaMax=3000
  const [searchParams, setSearchParams] = useSearchParams();
  const [avisos, setAvisos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0); // "Reintentar" lo cambia para volver a pedir

  // Se vuelve a pedir cada vez que cambia la URL
  useEffect(() => {
    async function cargar() {
      setCargando(true);
      setError(false);
      try {
        setAvisos(await obtenerAvisos(searchParams));
      } catch {
        setError(true);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [searchParams, intento]);

  function buscar(filtros) {
    const orden = searchParams.get("orden");
    // "Más coincidencias" solo tiene sentido con chips activos
    const sigueValido = orden && (orden !== "relevancia" || filtros.has("etiquetas"));
    if (sigueValido) filtros.set("orden", orden);
    setSearchParams(filtros);
  }

  function cambiarOrden(evento) {
    const nuevos = new URLSearchParams(searchParams);
    nuevos.set("orden", evento.target.value);
    setSearchParams(nuevos);
  }

  const municipio = searchParams.get("municipio");
  // Con chips activos, el backend ordena por coincidencias si no se pide otro orden
  const hayChips = searchParams.has("etiquetas");
  const orden = searchParams.get("orden") || (hayChips ? "relevancia" : "recientes");
  const contador = `${avisos.length} ${avisos.length === 1 ? "aviso" : "avisos"} en ${municipio || "La Laguna"}`;

  return (
    <>
      <h1>Cuartos y roomies en La Laguna</h1>
      {/* key: si la URL cambia (por ejemplo, "Quitar filtros"), el formulario se vuelve a crear con los valores nuevos */}
      <FiltrosAvisos key={searchParams.toString()} valores={searchParams} onBuscar={buscar} />

      {cargando && <p>Cargando avisos…</p>}

      {!cargando && error && (
        <div className="recuadro-error">
          <p>No pudimos cargar los avisos. Revisa tu conexión e intenta de nuevo.</p>
          <button type="button" className="boton boton-secundario" onClick={() => setIntento(intento + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && avisos.length === 0 && (
        <div className="listado-vacio">
          <p>No hay avisos con esos filtros.</p>
          <button type="button" className="boton boton-secundario" onClick={() => setSearchParams({})}>
            Quitar filtros
          </button>
        </div>
      )}

      {!cargando && !error && avisos.length > 0 && (
        <>
          <div className="listado-barra">
            <p>{contador}</p>
            <label>
              Ordenar por:{" "}
              <select value={orden} onChange={cambiarOrden}>
                {hayChips && <option value="relevancia">Más coincidencias</option>}
                <option value="recientes">Más recientes</option>
                <option value="precio_asc">Menor precio</option>
                <option value="precio_desc">Mayor precio</option>
              </select>
            </label>
          </div>
          <ul className="avisos">
            {avisos.map((aviso) => (
              <li key={aviso._id}>
                <TarjetaAviso aviso={aviso} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export default Listado;
