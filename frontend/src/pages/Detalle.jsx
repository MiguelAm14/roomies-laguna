import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { obtenerAviso, eliminarAviso, cambiarDisponible, alternarGuardado } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";
import { formatoRenta, haceCuanto } from "../utils/formato.js";
import { ESTADO_POR_MUNICIPIO } from "../constants/catalogos.js";
import ContactoTiras from "../components/ContactoTiras.jsx";
import Galeria from "../components/Galeria.jsx";
import "./Detalle.css";

function Detalle() {
  const { id } = useParams();
  const { usuario, actualizarGuardados } = useContext(AuthContext);
  const navigate = useNavigate();
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false); // mientras se elimina o se cambia Rentado/Disponible
  const [errorAccion, setErrorAccion] = useState("");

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
    setOcupado(true);
    setErrorAccion("");
    try {
      await eliminarAviso(id);
      navigate("/avisos");
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setOcupado(false);
    }
  }

  async function cambiarDisponibilidad() {
    setOcupado(true);
    setErrorAccion("");
    try {
      const actualizado = await cambiarDisponible(id, !aviso.disponible);
      setAviso({ ...aviso, disponible: actualizado.disponible });
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setOcupado(false);
    }
  }

  // Guardar / Quitar de guardados: la API responde cómo quedó y se actualiza la lista de la sesión
  async function cambiarGuardado() {
    setOcupado(true);
    setErrorAccion("");
    try {
      const respuesta = await alternarGuardado(id);
      const guardados = usuario.guardados || [];
      actualizarGuardados(respuesta.guardado ? [...guardados, id] : guardados.filter((guardado) => guardado !== id));
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setOcupado(false);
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

  // Es dueño si el aviso lo creó el usuario en sesión: ve sus acciones en lugar del contacto
  const esDueno = usuario && aviso.creadoPor?._id === usuario._id;
  // "Amueblado" no es etiqueta en la BD, pero en el detalle se muestra junto con las demás
  const caracteristicas = aviso.amueblado ? ["Amueblado", ...aviso.etiquetas] : aviso.etiquetas;
  const estaGuardado = usuario?.guardados?.includes(aviso._id);
  // Mapa: se abre OpenStreetMap buscando la colonia (sin librerías ni llamadas desde la app)
  const estado = ESTADO_POR_MUNICIPIO[aviso.municipio];
  const enlaceMapa = `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    `${aviso.colonia}, ${aviso.municipio}, ${estado}, México`
  )}`;

  return (
    <>
      <Link to="/avisos" className="detalle-volver">
        Volver a los resultados
      </Link>

      <div className="detalle">
        <div className="detalle-cabecera">
          {!aviso.disponible && <span className="etiqueta-rentado">Rentado</span>}
          <p className="detalle-ubicacion">
            {aviso.tipo} en {aviso.colonia}, {aviso.municipio}
          </p>
          <h1 className="detalle-titulo">{aviso.titulo}</h1>
          <p className="detalle-precio">{formatoRenta(aviso.renta)}</p>
          <p className="detalle-publicado">
            Publicado por {aviso.creadoPor?.nombre || "un usuario"} {haceCuanto(aviso.createdAt)}
          </p>
        </div>

        <aside className="detalle-lado">
          {esDueno ? (
            <div className="detalle-dueno">
              <p>Este aviso es tuyo.</p>
              <div className="detalle-dueno-acciones">
                <button type="button" className="boton boton-secundario" onClick={cambiarDisponibilidad} disabled={ocupado}>
                  {aviso.disponible ? "Marcar como rentado" : "Marcar como disponible"}
                </button>
                <Link to={`/avisos/${aviso._id}/editar`} className="boton boton-secundario">
                  Editar
                </Link>
              </div>
            </div>
          ) : (
            <ContactoTiras aviso={aviso} />
          )}

          {usuario && !esDueno && (
            <button type="button" className="boton boton-secundario" onClick={cambiarGuardado} disabled={ocupado}>
              {estaGuardado ? "Quitar de guardados" : "Guardar"}
            </button>
          )}

          {/* El botón solo se muestra al admin; la API también lo revisa (403 si no es admin) */}
          {usuario?.rol === "admin" && (
            <button type="button" className="boton boton-peligro" onClick={eliminar} disabled={ocupado}>
              Eliminar aviso
            </button>
          )}
          {errorAccion && <p className="error-campo">{errorAccion}</p>}
        </aside>

        <div className="detalle-cuerpo">
          <Galeria imagenes={aviso.imagenes} titulo={aviso.titulo} />

          {caracteristicas.length > 0 && (
            <ul className="detalle-caracteristicas">
              {caracteristicas.map((caracteristica) => (
                <li key={caracteristica}>✓ {caracteristica}</li>
              ))}
            </ul>
          )}

          <h2>Sobre el lugar</h2>
          <p className="detalle-descripcion">{aviso.descripcion}</p>

          <h2>Ubicación</h2>
          <p className="detalle-descripcion">
            {aviso.colonia}, {aviso.municipio}.{" "}
            <a href={enlaceMapa} target="_blank" rel="noreferrer">
              Ver en el mapa
            </a>
          </p>
        </div>
      </div>
    </>
  );
}

export default Detalle;
