import { useState } from "react";
import "./Galeria.css";

// Fotos del aviso (solo en el detalle). Sin fotos no se muestra nada.
function Galeria({ imagenes, titulo }) {
  const [actual, setActual] = useState(0);

  if (imagenes.length === 0) return null;

  return (
    <div className="galeria">
      <img className="galeria-principal" src={imagenes[actual]} alt={`Foto ${actual + 1} de ${titulo}`} />
      {imagenes.length > 1 && (
        <div className="galeria-miniaturas">
          {imagenes.map((imagen, indice) => (
            <button
              key={imagen}
              type="button"
              className={indice === actual ? "galeria-miniatura activa" : "galeria-miniatura"}
              aria-label={`Ver foto ${indice + 1}`}
              onClick={() => setActual(indice)}
            >
              <img src={imagen} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Galeria;
