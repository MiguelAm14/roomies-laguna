import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { iniciarSesion } from "../services/api.js";
import { AuthContext } from "../context/AuthContext.jsx";

function Entrar() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [datos, setDatos] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function cambiar(evento) {
    setDatos({ ...datos, [evento.target.name]: evento.target.value });
  }

  async function entrar(evento) {
    evento.preventDefault();
    if (!datos.email.trim() || !datos.password) {
      setError("Escribe tu correo y contraseña");
      return;
    }

    setEnviando(true);
    setError("");
    try {
      const respuesta = await iniciarSesion(datos);
      login(respuesta.token, respuesta.usuario);
      // Si llegó aquí desde una página protegida, regresa a ella
      navigate(location.state?.desde || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="recuadro-auth">
      <h1>Entrar</h1>
      <form className="formulario" onSubmit={entrar} noValidate>
        <label className="campo">
          Correo
          <input name="email" type="email" value={datos.email} onChange={cambiar} autoComplete="email" />
        </label>
        <label className="campo">
          Contraseña
          <input
            name="password"
            type="password"
            value={datos.password}
            onChange={cambiar}
            autoComplete="current-password"
          />
        </label>
        {error && <p className="error-campo">{error}</p>}
        <button type="submit" className="boton boton-principal" disabled={enviando}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </div>
  );
}

export default Entrar;
