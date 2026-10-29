import path from "node:path";
import fs from "node:fs/promises";
import { ISLANDS } from "./constants";
import { directorioSubidasClubs } from "./uploads";

const ISLAND_VALUES = ISLANDS.map((i) => i.value);

// Devuelve { datos } o { error }. `enlace` se normaliza a https:// si no trae esquema.
export function validarClub(campo) {
  const nombre = (campo("nombre") || "").trim();
  const isla = campo("isla");
  const horario = (campo("horario") || "").trim();
  let enlace = (campo("enlace") || "").trim();
  if (!nombre || nombre.length > 100) return { error: "El nombre debe tener entre 1 y 100 caracteres." };
  if (!ISLAND_VALUES.includes(isla)) return { error: "Isla inválida." };
  if (horario.length > 150) return { error: "El horario no puede superar 150 caracteres." };
  if (enlace) {
    if (!/^https?:\/\//i.test(enlace)) enlace = `https://${enlace}`;
    try {
      new URL(enlace);
    } catch {
      return { error: "Enlace externo inválido." };
    }
  }
  return {
    datos: {
      nombre,
      isla,
      descripcion: (campo("descripcion") || "").trim() || null,
      horario: horario || null,
      enlace: enlace || null,
      destacado: campo("destacado") === "true",
    },
  };
}

export function slugDe(nombre) {
  return nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "club";
}

// Solo borra archivos subidos desde el panel; las imágenes estáticas (/images/clubs) no se tocan.
export async function borrarFotoClub(ruta) {
  if (ruta?.startsWith("/uploads/clubs/")) await fs.rm(path.join(directorioSubidasClubs(), path.basename(ruta)), { force: true });
}
