import { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { obtenerContacto } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";
import "./ContactoTiras.css";

const TIRAS = [1, 2, 3, 4, 5, 6];

// Recuadro de contacto del detalle: sin sesión el número va oculto; con sesión se pide a la API
function ContactoTiras({ aviso }) {
  const { usuario } = useContext(AuthContext);
  const location = useLocation();
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!usuario || !aviso.disponible) return;
    async function cargar() {
      try {
        const datos = await obtenerContacto(aviso._id);
        setTelefono(datos.telefono);
      } catch (err) {
        setError(err.message);
      }
    }
    cargar();
  }, [usuario, aviso._id, aviso.disponible]);

  if (!aviso.disponible) {
    return (
      <div className="contacto">
        <p className="contacto-titulo">Este lugar ya se rentó.</p>
      </div>
    );
  }

  // Si cierra sesión en esta página, el número se vuelve a ocultar
  const numeroVisible = usuario ? telefono : "";
  const numero = numeroVisible
    ? `${numeroVisible.slice(0, 3)} ${numeroVisible.slice(3, 6)} ${numeroVisible.slice(6)}`
    : "87• ••• ••••";
  const mensaje = encodeURIComponent(`Hola, vi tu aviso "${aviso.titulo}" en Hospedaje y roomies`);
  const enlace = `https://wa.me/52${numeroVisible}?text=${mensaje}`;

  return (
    <div className="contacto">
      <div className="contacto-texto">
        <p className="contacto-titulo">¿Te interesa?</p>
        <p>
          {usuario
            ? "Arranca una tira para escribirle por WhatsApp."
            : "Entra con tu cuenta y arranca una tira para escribirle por WhatsApp."}
        </p>
      </div>

      {/* Las tiras son decorativas para el lector de pantalla: el botón de abajo hace lo mismo */}
      <div className="contacto-tiras" aria-hidden="true">
        {TIRAS.map((tira) =>
          numeroVisible ? (
            <a key={tira} href={enlace} target="_blank" rel="noreferrer" tabIndex={-1} className="contacto-tira activa">
              <span className="contacto-numero">{numero}</span>
            </a>
          ) : (
            <span key={tira} className="contacto-tira">
              <span className="contacto-numero">{numero}</span>
            </span>
          )
        )}
      </div>

      <div className="contacto-pie">
        {error && <p className="error-campo">{error}</p>}
        {!usuario && (
          <Link to="/login" state={{ desde: location.pathname }} className="boton boton-principal">
            Entrar para ver el WhatsApp
          </Link>
        )}
        {numeroVisible && (
          <a href={enlace} target="_blank" rel="noreferrer" className="boton boton-principal">
            Escribir por WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}

export default ContactoTiras;
