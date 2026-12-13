// 2800 → "$2,800 al mes"
export function formatoRenta(renta) {
  return `$${renta.toLocaleString("es-MX")} al mes`;
}

// Fecha → "hace 3 días", "hace 2 horas", "ayer"…
export function haceCuanto(fecha) {
  const formato = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });
  const minutos = Math.round((new Date(fecha) - Date.now()) / 60000);
  if (minutos > -1) return "hace un momento"; // Intl diría "este minuto"
  if (minutos > -60) return formato.format(minutos, "minute");

  const horas = Math.round(minutos / 60);
  if (horas > -24) return formato.format(horas, "hour");

  const dias = Math.round(horas / 24);
  if (dias > -30) return formato.format(dias, "day");

  return formato.format(Math.round(dias / 30), "month");
}
