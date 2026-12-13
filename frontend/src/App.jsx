import { Routes, Route } from "react-router";
import Encabezado from "./components/Encabezado.jsx";
import Pie from "./components/Pie.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";
import Inicio from "./pages/Inicio.jsx";
import Listado from "./pages/Listado.jsx";
import Detalle from "./pages/Detalle.jsx";
import Publicar from "./pages/Publicar.jsx";
import MisAvisos from "./pages/MisAvisos.jsx";
import Guardados from "./pages/Guardados.jsx";
import Usuarios from "./pages/Usuarios.jsx";
import Entrar from "./pages/Entrar.jsx";
import Registro from "./pages/Registro.jsx";
import NoEncontrado from "./pages/NoEncontrado.jsx";

function App() {
  return (
    <>
      <Encabezado />
      <main className="contenedor principal">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/avisos" element={<Listado />} />
          <Route
            path="/avisos/nuevo"
            element={
              <RutaProtegida>
                <Publicar />
              </RutaProtegida>
            }
          />
          <Route path="/avisos/:id" element={<Detalle />} />
          {/* Editar usa la misma página que Publicar: si hay :id, carga el aviso y guarda con PUT */}
          <Route
            path="/avisos/:id/editar"
            element={
              <RutaProtegida>
                <Publicar />
              </RutaProtegida>
            }
          />
          <Route
            path="/guardados"
            element={
              <RutaProtegida>
                <Guardados />
              </RutaProtegida>
            }
          />
          <Route
            path="/mis-avisos"
            element={
              <RutaProtegida>
                <MisAvisos />
              </RutaProtegida>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <RutaProtegida soloAdmin>
                <Usuarios />
              </RutaProtegida>
            }
          />
          <Route path="/login" element={<Entrar />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      <Pie />
    </>
  );
}

export default App;
