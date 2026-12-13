import { useEffect, useState } from "react";
import { obtenerSugerencias } from "../services/api.js";
import "./BuscadorSugerencias.css";

// Campo "¿Qué buscas?" con sugerencias de municipios y colonias desde 3 letras
function BuscadorSugerencias({ valor, onCambiar, onElegir }) {
  const [sugerencias, setSugerencias] = useState([]);
  const [abierta, setAbierta] = useState(false);
  const [activa, setActiva] = useState(-1); // opción marcada con las flechas

  // Pide sugerencias 300 ms después de la última tecla (si se sigue escribiendo, se cancela)
  useEffect(() => {
    if (valor.trim().length < 3) return;
    const espera = setTimeout(async () => {
      try {
        setSugerencias(await obtenerSugerencias(valor.trim()));
      } catch {
        setSugerencias([]); // sin sugerencias se puede buscar igual con "Buscar"
      }
    }, 300);
    return () => clearTimeout(espera);
  }, [valor]);

  const visible = abierta && valor.trim().length >= 3 && sugerencias.length > 0;

  function cambiar(evento) {
    onCambiar(evento.target.value);
    setAbierta(true);
    setActiva(-1);
  }

  function elegir(sugerencia) {
    setAbierta(false);
    onElegir(sugerencia);
  }

  function teclas(evento) {
    if (!visible) return;
    if (evento.key === "ArrowDown") {
      evento.preventDefault();
      setActiva((activa + 1) % sugerencias.length);
    } else if (evento.key === "ArrowUp") {
      evento.preventDefault();
      setActiva(activa <= 0 ? sugerencias.length - 1 : activa - 1);
    } else if (evento.key === "Enter" && activa >= 0) {
      evento.preventDefault(); // elige la opción en lugar de enviar el formulario
      elegir(sugerencias[activa]);
    } else if (evento.key === "Escape" || evento.key === "Enter") {
      setAbierta(false);
    }
  }

  return (
    <div className="buscador">
      <label className="campo">
        ¿Qué buscas?
        <input
          name="q"
          value={valor}
          onChange={cambiar}
          onKeyDown={teclas}
          onBlur={() => setAbierta(false)}
          autoComplete="off"
          aria-expanded={visible}
          placeholder="Colonia, escuela o palabra"
        />
      </label>

      {visible && (
        <ul className="buscador-lista">
          {sugerencias.map((sugerencia, indice) => (
            <li key={`${sugerencia.texto}-${sugerencia.municipio}`}>
              <button
                type="button"
                className={indice === activa ? "buscador-opcion activa" : "buscador-opcion"}
                // Evita que el campo pierda el foco (y cierre la lista) antes del clic
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={() => elegir(sugerencia)}
              >
                <span>{sugerencia.texto}</span>
                <span className="buscador-detalle">
                  {sugerencia.tipo === "municipio" ? "Municipio" : sugerencia.municipio}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default BuscadorSugerencias;
