import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router";
import { registrar } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";

function Registro() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [datos, setDatos] = useState({ nombre: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  async function crearCuenta(evento) {
    evento.preventDefault();
    if (!datos.nombre.trim() || !datos.email.trim() || !datos.password) {
      setError("Escribe tu nombre, correo y contraseña");
      return;
    }
    if (datos.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setEnviando(true);
    setError("");
    try {
      // El registro ya deja la sesión iniciada
      const respuesta = await registrar(datos);
      login(respuesta.token, respuesta.usuario);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="recuadro-auth">
      <h1>Crear cuenta</h1>
      <form className="formulario" onSubmit={crearCuenta} noValidate>
        <label className="campo">
          Nombre
          <input name="nombre" value={datos.nombre} onChange={cambiar} autoComplete="name" />
        </label>
        <label className="campo">
          Correo
          <input name="email" type="email" value={datos.email} onChange={cambiar} autoComplete="email" />
        </label>
        <label className="campo">
          Contraseña (mínimo 6 caracteres)
          <input
            name="password"
            type="password"
            value={datos.password}
            onChange={cambiar}
            autoComplete="new-password"
          />
        </label>
        {error && <p className="error-campo">{error}</p>}
        <button type="submit" className="boton boton-principal" disabled={enviando}>
          {enviando ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Entra</Link>
      </p>
    </div>
  );
}

export default Registro;
