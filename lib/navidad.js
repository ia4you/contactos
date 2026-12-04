// Temporada navideña: del 4 de diciembre al 6 de enero, ambos incluidos, según
// el calendario del dispositivo. Se repite sola cada año.
export function esNavidad(fecha = new Date()) {
  const mes = fecha.getMonth();
  const dia = fecha.getDate();
  return (mes === 11 && dia >= 4) || (mes === 0 && dia <= 6);
}
