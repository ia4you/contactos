import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Readable } from "node:stream";
import fs from "node:fs/promises";
import path from "node:path";
import formidable from "formidable";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { directorioSubidasRelatos, MIME_A_EXTENSION, MAX_TAMANO_FOTO } from "@/lib/uploads";
import { contieneVulgaridad, MENSAJE_RECHAZO } from "@/lib/filtroVulgar";
import { moderarConGroqEnSegundoPlano } from "@/lib/moderacionIA";
import { validarRelato } from "@/lib/relatos";

export const runtime = "nodejs";

// Texto completo para el editor (las listas solo traen el extracto). Solo el autor.
export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido." }, { status: 400 });

  const { rows } = await query(
    `SELECT id, contenido, imagen FROM publicaciones
      WHERE id = $1 AND user_id = $2 AND tipo = 'relato' AND deleted_at IS NULL`,
    [id, session.user.id]
  );
  if (!rows[0]) return NextResponse.json({ error: "Relato no encontrado." }, { status: 404 });
  return NextResponse.json({ relato: rows[0] });
}

async function parseFormulario(req, uploadDir) {
  const nodeReq = Readable.fromWeb(req.body);
  nodeReq.headers = Object.fromEntries(req.headers);
  nodeReq.method = "POST";
  const form = formidable({
    uploadDir,
    maxFileSize: MAX_TAMANO_FOTO,
    filter: ({ mimetype }) => Boolean(mimetype && MIME_A_EXTENSION[mimetype]),
  });
  return new Promise((resolve, reject) => {
    form.parse(nodeReq, (err, fields, files) => (err ? reject(err) : resolve({ fields, files })));
  });
}

// Edita texto e imagen (reemplazar o quitar). Solo el autor, como en eventos.
export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido." }, { status: 400 });

  const { rows: actual } = await query(
    `SELECT imagen FROM publicaciones
      WHERE id = $1 AND user_id = $2 AND tipo = 'relato' AND deleted_at IS NULL`,
    [id, session.user.id]
  );
  if (!actual[0]) return NextResponse.json({ error: "Relato no encontrado." }, { status: 404 });

  const dir = directorioSubidasRelatos();
  await fs.mkdir(dir, { recursive: true });
  let fields, files;
  try {
    ({ fields, files } = await parseFormulario(req, dir));
  } catch (err) {
    console.error("Error al procesar la edición del relato:", err);
    return NextResponse.json({ error: "No se pudo procesar la imagen. Máximo 5MB, formatos jpg/png/webp." }, { status: 400 });
  }
  const campo = (n) => (Array.isArray(fields[n]) ? fields[n][0] : fields[n]);
  const archivo = Array.isArray(files.file) ? files.file[0] : files.file;
  const descartar = () => (archivo ? fs.unlink(archivo.filepath).catch(() => {}) : null);

  const contenido = typeof campo("contenido") === "string" ? campo("contenido").trim() : "";
  const error = validarRelato(contenido) || (contieneVulgaridad(contenido) ? MENSAJE_RECHAZO : null);
  if (error || (archivo && campo("certifico") !== "true")) {
    await descartar();
    return NextResponse.json(
      { error: error || "Debes certificar que todas las personas de la foto son mayores de edad y han consentido." },
      { status: 400 }
    );
  }

  let imagen = actual[0].imagen;
  if (archivo) {
    const nueva = `${uuidv4()}.webp`;
    try {
      await sharp(archivo.filepath)
        .rotate()
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(path.join(dir, nueva));
    } catch (err) {
      console.error("Error al procesar la imagen del relato con sharp:", err);
      return NextResponse.json({ error: "No se pudo procesar la imagen." }, { status: 400 });
    } finally {
      await descartar();
    }
    imagen = nueva;
  } else if (campo("quitarImagen") === "true") {
    imagen = null;
  }

  // revision_pendiente se limpia: el texto nuevo se vuelve a moderar abajo.
  const { rows } = await query(
    `UPDATE publicaciones SET contenido = $1, imagen = $2, revision_pendiente = false
      WHERE id = $3 AND user_id = $4 AND tipo = 'relato' AND deleted_at IS NULL
      RETURNING id, contenido, imagen`,
    [contenido, imagen, id, session.user.id]
  );
  if (!rows[0]) return NextResponse.json({ error: "Relato no encontrado." }, { status: 404 });

  if (actual[0].imagen && actual[0].imagen !== imagen) {
    await fs.unlink(path.join(dir, path.basename(actual[0].imagen))).catch(() => {});
  }

  moderarConGroqEnSegundoPlano({
    texto: contenido.slice(0, 3000),
    tabla: "publicaciones",
    id,
    endpoint: "/api/relatos/[id]:editar",
    userId: session.user.id,
  }).catch((err) => console.error("Error en moderarConGroqEnSegundoPlano:", err));

  return NextResponse.json({ relato: rows[0] });
}
