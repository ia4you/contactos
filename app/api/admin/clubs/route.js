import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import { requireAdmin } from "@/lib/adminAuth";
import { query } from "@/lib/db";
import { ISLANDS } from "@/lib/constants";
import { leerFormulario, guardarFotoEvento } from "@/lib/eventosAdmin";
import { validarClub, slugDe } from "@/lib/clubsAdmin";
import { directorioSubidasClubs } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  const isla = req.nextUrl.searchParams.get("isla");
  const filtrar = isla && ISLANDS.some((i) => i.value === isla);
  const { rows } = await query(
    `SELECT id, nombre, slug, isla, descripcion, horario, foto1, web, destacado, created_at
       FROM clubs WHERE deleted_at IS NULL ${filtrar ? "AND isla = $1" : ""}
      ORDER BY destacado DESC, id ASC LIMIT 300`,
    filtrar ? [isla] : []
  );
  return NextResponse.json({ clubs: rows });
}

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  let campo, archivo;
  try {
    ({ campo, archivo } = await leerFormulario(req));
  } catch (err) {
    console.error("Error al leer el formulario del club:", err);
    return NextResponse.json({ error: "No se pudo procesar la solicitud. Foto máx. 5MB, formatos jpg/png/webp." }, { status: 400 });
  }
  const descartar = () => (archivo ? fs.unlink(archivo.filepath).catch(() => {}) : null);

  const { datos, error: errVal } = validarClub(campo);
  if (errVal) {
    await descartar();
    return NextResponse.json({ error: errVal }, { status: 400 });
  }

  let foto = null;
  if (archivo) {
    try {
      foto = `/uploads/clubs/${await guardarFotoEvento(archivo, directorioSubidasClubs())}`;
    } catch (err) {
      console.error("Error al procesar la foto del club:", err);
      return NextResponse.json({ error: "No se pudo procesar la foto." }, { status: 400 });
    }
  }

  // slug único (incluye borrados: la columna es UNIQUE): nombre, nombre-2, nombre-3…
  const base = slugDe(datos.nombre);
  const { rows: usados } = await query(`SELECT slug FROM clubs WHERE slug = $1 OR slug LIKE $2`, [base, `${base}-%`]);
  const set = new Set(usados.map((r) => r.slug));
  let slug = base;
  for (let n = 2; set.has(slug); n++) slug = `${base}-${n}`;

  if (datos.destacado) await query(`UPDATE clubs SET destacado = false WHERE destacado AND deleted_at IS NULL`);
  const { rows } = await query(
    `INSERT INTO clubs (nombre, slug, isla, descripcion, horario, web, foto1, destacado)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
    [datos.nombre, slug, datos.isla, datos.descripcion, datos.horario, datos.enlace, foto, datos.destacado]
  );
  return NextResponse.json({ id: rows[0].id });
}
