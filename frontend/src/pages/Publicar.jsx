import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { crearAviso } from "../services/api.js";
import { MUNICIPIOS, TIPOS, ETIQUETAS } from "../constants/catalogos.js";
import Chip from "../components/Chip.jsx";
import "./Publicar.css";

const AVISO_VACIO = {
  titulo: "",
  tipo: TIPOS[0],
  municipio: MUNICIPIOS[0],
  colonia: "",
  renta: "",
  amueblado: false,
  etiquetas: [],
  descripcion: "",
  telefono: "",
};

// Mismas reglas que el modelo del backend; regresa { campo: "mensaje" }
function validar(aviso) {
  const errores = {};
  if (!aviso.titulo.trim()) errores.titulo = "Escribe un título";
  if (!aviso.colonia.trim()) errores.colonia = "Escribe la colonia o localidad";
  if (!(Number(aviso.renta) > 0)) errores.renta = "Escribe una renta mayor a 0";
  if (!aviso.descripcion.trim()) errores.descripcion = "Escribe una descripción";
  if (!/^\d{10}$/.test(aviso.telefono)) errores.telefono = "El WhatsApp debe tener 10 dígitos";
  return errores;
}

function Publicar() {
  const navigate = useNavigate();
  const [aviso, setAviso] = useState(AVISO_VACIO);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);

  function cambiar(evento) {
    const { name, type, value, checked } = evento.target;
    setAviso({ ...aviso, [name]: type === "checkbox" ? checked : value });
  }

  // Agrega o quita una característica (selección múltiple)
  function cambiarEtiqueta(etiqueta) {
    const etiquetas = aviso.etiquetas.includes(etiqueta)
      ? aviso.etiquetas.filter((actual) => actual !== etiqueta)
      : [...aviso.etiquetas, etiqueta];
    setAviso({ ...aviso, etiquetas });
  }

  async function publicar(evento) {
    evento.preventDefault();
    const nuevosErrores = validar(aviso);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviando(true);
    setErrorGeneral("");
    try {
      const creado = await crearAviso({ ...aviso, renta: Number(aviso.renta) });
      navigate(`/avisos/${creado._id}`);
    } catch (err) {
      setErrorGeneral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  // Clase del input: borde rojo si ese campo tiene error
  const claseCampo = (nombre) => (errores[nombre] ? "campo-invalido" : "");

  return (
    <>
      <h1>Publicar aviso</h1>
      <form className="formulario publicar" onSubmit={publicar} noValidate>
        <label className="campo">
          Título
          <input name="titulo" value={aviso.titulo} onChange={cambiar} maxLength={100} className={claseCampo("titulo")} />
          {errores.titulo && <span className="error-campo">{errores.titulo}</span>}
        </label>

        <div className="publicar-fila">
          <label className="campo">
            Tipo
            <select name="tipo" value={aviso.tipo} onChange={cambiar}>
              {TIPOS.map((tipo) => (
                <option key={tipo}>{tipo}</option>
              ))}
            </select>
          </label>
          <label className="campo">
            Municipio
            <select name="municipio" value={aviso.municipio} onChange={cambiar}>
              {MUNICIPIOS.map((municipio) => (
                <option key={municipio}>{municipio}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="campo">
          Colonia o localidad
          <input name="colonia" value={aviso.colonia} onChange={cambiar} className={claseCampo("colonia")} />
          {errores.colonia && <span className="error-campo">{errores.colonia}</span>}
        </label>

        <div className="publicar-fila">
          <label className="campo">
            Renta al mes
            <input
              name="renta"
              type="number"
              inputMode="numeric"
              value={aviso.renta}
              onChange={cambiar}
              placeholder="$"
              className={claseCampo("renta")}
            />
            {errores.renta && <span className="error-campo">{errores.renta}</span>}
          </label>
          <label className="publicar-casilla">
            <input name="amueblado" type="checkbox" checked={aviso.amueblado} onChange={cambiar} />
            Amueblado
          </label>
        </div>

        <fieldset className="publicar-caracteristicas">
          <legend>Características</legend>
          <div className="publicar-chips">
            {ETIQUETAS.map((etiqueta) => (
              <Chip
                key={etiqueta}
                texto={etiqueta}
                activo={aviso.etiquetas.includes(etiqueta)}
                onClick={() => cambiarEtiqueta(etiqueta)}
              />
            ))}
          </div>
        </fieldset>

        <label className="campo">
          Descripción
          <textarea
            name="descripcion"
            value={aviso.descripcion}
            onChange={cambiar}
            rows={5}
            maxLength={1000}
            className={claseCampo("descripcion")}
          />
          {errores.descripcion && <span className="error-campo">{errores.descripcion}</span>}
        </label>

        <label className="campo">
          WhatsApp (10 dígitos)
          <input
            name="telefono"
            type="tel"
            inputMode="numeric"
            value={aviso.telefono}
            onChange={cambiar}
            maxLength={10}
            className={claseCampo("telefono")}
          />
          {errores.telefono && <span className="error-campo">{errores.telefono}</span>}
        </label>

        {errorGeneral && <p className="error-campo">{errorGeneral}</p>}

        <div className="publicar-acciones">
          <button type="submit" className="boton boton-principal" disabled={enviando}>
            {enviando ? "Publicando…" : "Publicar aviso"}
          </button>
          <Link to="/avisos">Cancelar</Link>
        </div>
      </form>
    </>
  );
}

export default Publicar;
