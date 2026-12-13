import { useState } from "react";
import { MUNICIPIOS, TIPOS } from "../constants/catalogos.js";
import "./FiltrosAvisos.css";

// Barra de búsqueda de Inicio y del Listado.
// Recibe los filtros actuales de la URL y, al buscar, entrega los nuevos (solo los que tienen valor).
function FiltrosAvisos({ valores, onBuscar }) {
  const [filtros, setFiltros] = useState({
    q: valores.get("q") || "",
    municipio: valores.get("municipio") || "",
    tipo: valores.get("tipo") || "",
    rentaMax: valores.get("rentaMax") || "",
  });
  const [error, setError] = useState("");

  function cambiar(evento) {
    setFiltros({ ...filtros, [evento.target.name]: evento.target.value });
  }

  function buscar(evento) {
    evento.preventDefault();
    if (filtros.rentaMax !== "" && !(Number(filtros.rentaMax) > 0)) {
      setError("Escribe una renta mayor a 0");
      return;
    }
    setError("");

    const nuevos = new URLSearchParams();
    for (const [nombre, valor] of Object.entries(filtros)) {
      if (valor.trim() !== "") nuevos.set(nombre, valor.trim());
    }
    onBuscar(nuevos);
  }

  return (
    <form className="filtros" onSubmit={buscar}>
      <label className="campo filtros-texto">
        ¿Qué buscas?
        <input name="q" value={filtros.q} onChange={cambiar} placeholder="Colonia, escuela o palabra" />
      </label>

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
    </form>
  );
}

export default FiltrosAvisos;
