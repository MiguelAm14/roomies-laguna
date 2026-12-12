const VARIANTES = { a: "[aáÁ]", e: "[eéÉ]", i: "[iíÍ]", o: "[oóÓ]", u: "[uúÚüÜ]", n: "[nñÑ]" };

// "torreon", "TORREON" o "Torreón" → /t[oóÓ]rr[eéÉ][oóÓ][nñÑ]/i (encuentra "Torreón")
export function regexSinAcentos(texto) {
  const limpio = texto
    .trim()
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // quita los acentos de lo que escribió el usuario
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escapa caracteres especiales
  const patron = limpio.split("").map((letra) => VARIANTES[letra] || letra).join("");
  return new RegExp(patron, "i");
}
