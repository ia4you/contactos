import { Readable } from "node:stream";
import fs from "node:fs/promises";
import path from "node:path";
import formidable from "formidable";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { ISLANDS } from "./constants";
import { directorioSubidasEventos, MIME_A_EXTENSION, MAX_TAMANO_FOTO } from "./uploads";

export const OFICIAL_EMAIL = "oficial@contactos.turel.es";
export const TIPOS_EVENTO = ["quedada", "fiesta", "club", "otro"];
const ISLAND_VALUES = ISLANDS.map((i) => i.value);

// Lee el multipart (mismo patrón que /api/eventos) y devuelve campos + foto temporal.
export async function leerFormulario(req) {
  const uploadDir = directorioSubidasEventos();
  await fs.mkdir(uploadDir, { recursive: true });

  const nodeReq = Readable.fromWeb(req.body);
  nodeReq.headers = Object.fromEntries(req.headers);
  nodeReq.method = "POST";
  const form = formidable({
    uploadDir,
    maxFileSize: MAX_TAMANO_FOTO,
    filter: ({ mimetype }) => Boolean(mimetype && MIME_A_EXTENSION[mimetype]),
  });
  const { fields, files } = await new Promise((resolve, reject) =>
    form.parse(nodeReq, (err, f, fl) => (err ? reject(err) : resolve({ fields: f, files: fl })))
  );
  const campo = (n) => (Array.isArray(fields[n]) ? fields[n][0] : fields[n]);
  const archivo = Array.isArray(files.file) ? files.file[0] : files.file;
  return { campo, archivo };
}

// Devuelve { datos } o { error }. `exigirFutura`: solo al crear.
export function validarEvento(campo, { exigirFutura }) {
  const titulo = (campo("titulo") || "").trim();
  const isla = campo("isla");
  const fecha = new Date(campo("fechaEvento"));
  const aforoRaw = campo("aforo");
  const aforo = aforoRaw != null && aforoRaw !== "" ? Number(aforoRaw) : null;
  if (!titulo || titulo.length > 100) return { error: "El título debe tener entre 1 y 100 caracteres." };
  if (!ISLAND_VALUES.includes(isla)) return { error: "Isla inválida." };
  if (Number.isNaN(fecha.getTime()) || (exigirFutura && fecha.getTime() < Date.now())) {
    return { error: exigirFutura ? "La fecha del evento debe ser válida y futura." : "Fecha inválida." };
  }
  if (aforo != null && (!Number.isInteger(aforo) || aforo < 1)) return { error: "Aforo inválido." };
  return {
    datos: {
      titulo,
      descripcion: (campo("descripcion") || "").trim() || null,
      isla,
      lugar: (campo("lugar") || "").trim() || null,
      fecha: fecha.toISOString(),
      aforo,
      tipo: TIPOS_EVENTO.includes(campo("tipo")) ? campo("tipo") : "quedada",
    },
  };
}

// Procesa la foto temporal a WebP 1200 px; devuelve el nombre final o lanza.
export async function guardarFotoEvento(archivo, dir = directorioSubidasEventos()) {
  await fs.mkdir(dir, { recursive: true });
  const nombre = `${uuidv4()}.webp`;
  try {
    await sharp(archivo.filepath).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(dir, nombre));
  } finally {
    await fs.unlink(archivo.filepath).catch(() => {});
  }
  return nombre;
}

export async function borrarFotoEvento(nombre) {
  if (nombre) await fs.rm(path.join(directorioSubidasEventos(), path.basename(nombre)), { force: true });
}
