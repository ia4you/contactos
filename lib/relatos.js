// Constantes y helpers compartidos (servidor y cliente) de los relatos.
export const RELATO_MAX = 10000;
export const RELATO_EXTRACTO = 400;
// Con esto se trunca en SQL (un carácter de más para saber si hay corte).
export const RELATO_EXTRACTO_SQL = RELATO_EXTRACTO + 1;

export function validarRelato(texto) {
  const t = typeof texto === "string" ? texto.trim() : "";
  if (!t || t.length > RELATO_MAX) return `El relato debe tener entre 1 y ${RELATO_MAX} caracteres.`;
  return null;
}

// Recorta en el último espacio para no partir palabras.
export function extracto(texto) {
  const t = texto || "";
  if (t.length <= RELATO_EXTRACTO) return t;
  const corte = t.slice(0, RELATO_EXTRACTO);
  const i = corte.lastIndexOf(" ");
  return `${(i > RELATO_EXTRACTO / 2 ? corte.slice(0, i) : corte).trimEnd()}…`;
}

export const relatoImagenSrc = (filename) => `/uploads/relatos/${filename}`;
