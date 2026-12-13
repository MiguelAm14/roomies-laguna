import { Link } from "react-router";
import { formatoRenta } from "../utils/formato.js";
import "./TarjetaAviso.css";

function TarjetaAviso({ aviso }) {
  return (
    <Link to={`/avisos/${aviso._id}`} className="tarjeta-aviso">
      {!aviso.disponible && <span className="etiqueta-rentado">Rentado</span>}
      <p className="tarjeta-ubicacion">
        {aviso.tipo} en {aviso.colonia}, {aviso.municipio}
      </p>
      <h2 className="tarjeta-titulo">{aviso.titulo}</h2>
      <p className={aviso.disponible ? "tarjeta-precio" : "tarjeta-precio tachado"}>
        {formatoRenta(aviso.renta)}
      </p>
      {aviso.etiquetas.length > 0 && (
        <ul className="tarjeta-etiquetas">
          {aviso.etiquetas.map((etiqueta) => (
            <li key={etiqueta}>✓ {etiqueta}</li>
          ))}
        </ul>
      )}
      {/* En el listado nunca se muestran fotos: solo cuántas tiene */}
      {aviso.imagenes.length > 0 && (
        <p className="tarjeta-fotos">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h3l2-3h6l2 3h3v13H4z" fill="none" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          {aviso.imagenes.length === 1 ? "1 foto" : `${aviso.imagenes.length} fotos`}
        </p>
      )}
    </Link>
  );
}

export default TarjetaAviso;
