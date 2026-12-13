import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { obtenerAviso, eliminarAviso } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { formatoRenta, haceCuanto } from "../utils/formato.js";
import "./Detalle.css";

function Detalle() {
  const { id } = useParams();
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState("");

  useEffect(() => {
    async function cargar() {
      setCargando(true);
      setError("");
      try {
        setAviso(await obtenerAviso(id));
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [id]);

  async function eliminar() {
    if (!window.confirm("¿Eliminar este aviso? No se puede deshacer.")) return;
    setEliminando(true);
    setErrorEliminar("");
    try {
      await eliminarAviso(id);
      navigate("/avisos");
    } catch (err) {
      setErrorEliminar(err.message);
    } finally {
      setEliminando(false);
    }
  }

  if (cargando) return <p>Cargando aviso…</p>;

  if (error) {
    return (
      <div className="recuadro-error">
        <p>{error}</p>
        <Link to="/avisos">Ir a los avisos</Link>
      </div>
    );
  }

  // "Amueblado" no es etiqueta en la BD, pero en el detalle se muestra junto con las demás
  const caracteristicas = aviso.amueblado ? ["Amueblado", ...aviso.etiquetas] : aviso.etiquetas;

  return (
    <>
      <Link to="/avisos" className="detalle-volver">
        Volver a los resultados
      </Link>

      <div className="detalle">
        <article className="detalle-contenido">
          {!aviso.disponible && <span className="etiqueta-rentado">Rentado</span>}
          <p className="detalle-ubicacion">
            {aviso.tipo} en {aviso.colonia}, {aviso.municipio}
          </p>
          <h1 className="detalle-titulo">{aviso.titulo}</h1>
          <p className="detalle-precio">{formatoRenta(aviso.renta)}</p>
          <p className="detalle-publicado">
            Publicado por {aviso.creadoPor?.nombre || "un usuario"} {haceCuanto(aviso.createdAt)}
          </p>

          {caracteristicas.length > 0 && (
            <ul className="detalle-caracteristicas">
              {caracteristicas.map((caracteristica) => (
                <li key={caracteristica}>✓ {caracteristica}</li>
              ))}
            </ul>
          )}

          <h2>Sobre el lugar</h2>
          <p className="detalle-descripcion">{aviso.descripcion}</p>
        </article>

        <aside className="detalle-lado">
          {/* El botón solo se muestra al admin; la API también lo revisa (403 si no es admin) */}
          {usuario?.rol === "admin" && (
            <button type="button" className="boton boton-peligro" onClick={eliminar} disabled={eliminando}>
              {eliminando ? "Eliminando…" : "Eliminar aviso"}
            </button>
          )}
          {errorEliminar && <p className="error-campo">{errorEliminar}</p>}
        </aside>
      </div>
    </>
  );
}

export default Detalle;
