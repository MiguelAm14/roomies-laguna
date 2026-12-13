import { Link } from "react-router";

function NoEncontrado() {
  return (
    <>
      <h1>No encontramos esta página.</h1>
      <Link to="/avisos">Ir a los avisos</Link>
    </>
  );
}

export default NoEncontrado;
