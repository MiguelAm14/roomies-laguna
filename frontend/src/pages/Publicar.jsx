import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { crearAviso, editarAviso, obtenerAviso, obtenerContacto } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";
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

const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];
const PESO_MAXIMO = 2 * 1024 * 1024; // 2 MB

// Mismas reglas que el backend; regresa { campo: "mensaje" }
function validar(aviso, fotos) {
  const errores = {};
  if (!aviso.titulo.trim()) errores.titulo = "Escribe un título";
  if (!aviso.colonia.trim()) errores.colonia = "Escribe la colonia o localidad";
  if (!(Number(aviso.renta) > 0)) errores.renta = "Escribe una renta mayor a 0";
  if (!aviso.descripcion.trim()) errores.descripcion = "Escribe una descripción";
  if (!/^\d{10}$/.test(aviso.telefono)) errores.telefono = "El WhatsApp debe tener 10 dígitos";

  if (fotos.length > 3) {
    errores.fotos = "Puedes subir máximo 3 fotos";
  } else if (fotos.some((foto) => !TIPOS_FOTO.includes(foto.type))) {
    errores.fotos = "Las fotos deben ser JPG, PNG o WEBP";
  } else if (fotos.some((foto) => foto.size > PESO_MAXIMO)) {
    errores.fotos = "Cada foto puede pesar máximo 2 MB";
  }
  return errores;
}

// Publicar manda FormData (campos y fotos); las etiquetas van como texto separado por comas
function armarFormulario(aviso, fotos) {
  const formulario = new FormData();
  for (const campo of ["titulo", "tipo", "municipio", "colonia", "renta", "descripcion", "telefono"]) {
    formulario.append(campo, aviso[campo]);
  }
  formulario.append("amueblado", aviso.amueblado);
  formulario.append("etiquetas", aviso.etiquetas.join(","));
  for (const foto of fotos) {
    formulario.append("imagenes", foto);
  }
  return formulario;
}

// Sirve para publicar (/avisos/nuevo) y para editar (/avisos/:id/editar)
function Publicar() {
  const { id } = useParams();
  const editando = Boolean(id);
  const { usuario } = useContext(AuthContext);
  const navigate = useNavigate();
  const [aviso, setAviso] = useState(AVISO_VACIO);
  const [fotos, setFotos] = useState([]);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(editando);
  const [errorCarga, setErrorCarga] = useState("");

  // Al editar: se carga el aviso y su WhatsApp (el detalle público no trae el teléfono)
  useEffect(() => {
    if (!editando) return;
    async function cargar() {
      try {
        const existente = await obtenerAviso(id);
        if (existente.creadoPor?._id !== usuario._id) {
          setErrorCarga("No puedes editar un aviso que no es tuyo");
          return;
        }
        const contacto = await obtenerContacto(id);
        setAviso({
          titulo: existente.titulo,
          tipo: existente.tipo,
          municipio: existente.municipio,
          colonia: existente.colonia,
          renta: String(existente.renta),
          amueblado: existente.amueblado,
          etiquetas: existente.etiquetas,
          descripcion: existente.descripcion,
          telefono: contacto.telefono,
        });
      } catch (err) {
        setErrorCarga(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, [editando, id, usuario._id]);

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

  async function guardar(evento) {
    evento.preventDefault();
    const nuevosErrores = validar(aviso, fotos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviando(true);
    setErrorGeneral("");
    try {
      let resultado;
      if (editando) {
        resultado = await editarAviso(id, { ...aviso, renta: Number(aviso.renta) });
      } else {
        resultado = await crearAviso(armarFormulario(aviso, fotos));
      }
      navigate(`/avisos/${resultado._id}`);
    } catch (err) {
      setErrorGeneral(err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) return <p>Cargando aviso…</p>;

  if (errorCarga) {
    return (
      <div className="recuadro-error">
        <p>{errorCarga}</p>
        <Link to="/mis-avisos">Ir a mis avisos</Link>
      </div>
    );
  }

  // Clase del input: borde rojo si ese campo tiene error
  const claseCampo = (nombre) => (errores[nombre] ? "campo-invalido" : "");

  let textoBoton = editando ? "Guardar cambios" : "Publicar aviso";
  if (enviando) textoBoton = editando ? "Guardando…" : "Publicando…";

  return (
    <>
      <h1>{editando ? "Editar aviso" : "Publicar aviso"}</h1>
      <form className="formulario publicar" onSubmit={guardar} noValidate>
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

        {editando ? (
          <p className="publicar-nota">Las fotos se eligen al publicar y no se cambian al editar.</p>
        ) : (
          <label className="campo">
            Fotos (opcional, hasta 3)
            <input
              name="imagenes"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(evento) => setFotos([...evento.target.files])}
              className={claseCampo("fotos")}
            />
            {errores.fotos && <span className="error-campo">{errores.fotos}</span>}
          </label>
        )}

        {errorGeneral && <p className="error-campo">{errorGeneral}</p>}

        <div className="publicar-acciones">
          <button type="submit" className="boton boton-principal" disabled={enviando}>
            {textoBoton}
          </button>
          <Link to={editando ? `/avisos/${id}` : "/avisos"}>Cancelar</Link>
        </div>
      </form>
    </>
  );
}

export default Publicar;
