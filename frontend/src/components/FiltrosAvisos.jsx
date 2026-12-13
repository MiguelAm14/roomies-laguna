import { useState } from "react";
import { MUNICIPIOS, TIPOS, ETIQUETAS } from "../constants/catalogos.js";
import BuscadorSugerencias from "./BuscadorSugerencias.jsx";
import Chip from "./Chip.jsx";
import "./FiltrosAvisos.css";

// "Amueblado" se muestra como chip, pero en la URL va como amueblado=true (no es etiqueta)
const CHIPS = ["Amueblado", ...ETIQUETAS];

// Barra de búsqueda de Inicio y del Listado.
// Recibe los filtros actuales de la URL y, al buscar, entrega los nuevos (solo los que tienen valor).
function FiltrosAvisos({ valores, onBuscar }) {
  const [filtros, setFiltros] = useState({
    q: valores.get("q") || "",
    municipio: valores.get("municipio") || "",
    tipo: valores.get("tipo") || "",
    rentaMax: valores.get("rentaMax") || "",
    amueblado: valores.get("amueblado") === "true",
    etiquetas: valores.get("etiquetas") ? valores.get("etiquetas").split(",") : [],
  });
  const [error, setError] = useState("");

  function aplicar(nuevos) {
    if (nuevos.rentaMax !== "" && !(Number(nuevos.rentaMax) > 0)) {
      setError("Escribe una renta mayor a 0");
      return;
    }
    setError("");

    const parametros = new URLSearchParams();
    for (const nombre of ["q", "municipio", "tipo", "rentaMax"]) {
      if (nuevos[nombre].trim() !== "") parametros.set(nombre, nuevos[nombre].trim());
    }
    if (nuevos.amueblado) parametros.set("amueblado", "true");
    if (nuevos.etiquetas.length > 0) parametros.set("etiquetas", nuevos.etiquetas.join(","));
    onBuscar(parametros);
  }

  function cambiar(evento) {
    setFiltros({ ...filtros, [evento.target.name]: evento.target.value });
  }

  function buscar(evento) {
    evento.preventDefault();
    aplicar(filtros);
  }

  // Los chips buscan en cuanto se activan o desactivan
  function cambiarChip(chip) {
    let nuevos;
    if (chip === "Amueblado") {
      nuevos = { ...filtros, amueblado: !filtros.amueblado };
    } else if (filtros.etiquetas.includes(chip)) {
      nuevos = { ...filtros, etiquetas: filtros.etiquetas.filter((etiqueta) => etiqueta !== chip) };
    } else {
      nuevos = { ...filtros, etiquetas: [...filtros.etiquetas, chip] };
    }
    setFiltros(nuevos);
    aplicar(nuevos);
  }

  // Municipio: se elige en el selector. Colonia: se busca su nombre dentro de su municipio.
  function elegirSugerencia(sugerencia) {
    let nuevos;
    if (sugerencia.tipo === "municipio") {
      nuevos = { ...filtros, q: "", municipio: sugerencia.texto };
    } else {
      nuevos = { ...filtros, q: sugerencia.texto, municipio: sugerencia.municipio };
    }
    setFiltros(nuevos);
    aplicar(nuevos);
  }

  function chipActivo(chip) {
    return chip === "Amueblado" ? filtros.amueblado : filtros.etiquetas.includes(chip);
  }

  return (
    <form className="filtros" onSubmit={buscar}>
      <div className="filtros-campos">
        <div className="filtros-texto">
          <BuscadorSugerencias
            valor={filtros.q}
            onCambiar={(texto) => setFiltros({ ...filtros, q: texto })}
            onElegir={elegirSugerencia}
          />
        </div>

        <label className="campo">
          Municipio
          <select name="municipio" value={filtros.municipio} onChange={cambiar}>
            <option value="">Toda La Laguna</option>
            {MUNICIPIOS.map((municipio) => (
              <option key={municipio}>{municipio}</option>
            ))}
          </select>
        </label>

        <label className="campo">
          Tipo
          <select name="tipo" value={filtros.tipo} onChange={cambiar}>
            <option value="">Todos los tipos</option>
            {TIPOS.map((tipo) => (
              <option key={tipo}>{tipo}</option>
            ))}
          </select>
        </label>

        <label className="campo filtros-renta">
          Renta máx.
          <input
            name="rentaMax"
            type="number"
            inputMode="numeric"
            value={filtros.rentaMax}
            onChange={cambiar}
            className={error ? "campo-invalido" : ""}
            placeholder="$"
          />
          {error && <span className="error-campo">{error}</span>}
        </label>

        <button type="submit" className="boton boton-buscar filtros-boton">
          Buscar
        </button>
      </div>

      <div className="filtros-chips">
        {CHIPS.map((chip) => (
          <Chip key={chip} texto={chip} activo={chipActivo(chip)} onClick={() => cambiarChip(chip)} />
        ))}
      </div>
    </form>
  );
}

export default FiltrosAvisos;
