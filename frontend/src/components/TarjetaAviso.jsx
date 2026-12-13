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
    </Link>
  );
}

export default TarjetaAviso;
