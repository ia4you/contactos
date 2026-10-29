import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import { requireAdmin } from "@/lib/adminAuth";
import { query } from "@/lib/db";
import { leerFormulario, guardarFotoEvento } from "@/lib/eventosAdmin";
import { validarClub, borrarFotoClub } from "@/lib/clubsAdmin";
import { directorioSubidasClubs } from "@/lib/uploads";

export const runtime = "nodejs";

export async function PATCH(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido." }, { status: 400 });

  let campo, archivo;
  try {
    ({ campo, archivo } = await leerFormulario(req));
  } catch {
    return NextResponse.json({ error: "No se pudo procesar la solicitud. Foto máx. 5MB, formatos jpg/png/webp." }, { status: 400 });
  }
  const descartar = () => (archivo ? fs.unlink(archivo.filepath).catch(() => {}) : null);

  const { rows: previo } = await query(`SELECT foto1 FROM clubs WHERE id = $1 AND deleted_at IS NULL`, [id]);
  if (!previo[0]) {
    await descartar();
    return NextResponse.json({ error: "Club no encontrado." }, { status: 404 });
  }
  const { datos, error: errVal } = validarClub(campo);
  if (errVal) {
    await descartar();
    return NextResponse.json({ error: errVal }, { status: 400 });
  }

  let foto = previo[0].foto1;
  if (archivo) {
    try {
      foto = `/uploads/clubs/${await guardarFotoEvento(archivo, directorioSubidasClubs())}`;
    } catch {
      return NextResponse.json({ error: "No se pudo procesar la foto." }, { status: 400 });
    }
  } else if (campo("quitarFoto") === "true") {
    foto = null;
  }

  if (datos.destacado) await query(`UPDATE clubs SET destacado = false WHERE destacado AND id <> $1 AND deleted_at IS NULL`, [id]);
  await query(
    `UPDATE clubs SET nombre=$1, isla=$2, descripcion=$3, horario=$4, web=$5, foto1=$6, destacado=$7 WHERE id=$8`,
    [datos.nombre, datos.isla, datos.descripcion, datos.horario, datos.enlace, foto, datos.destacado, id]
  );
  if (foto !== previo[0].foto1) await borrarFotoClub(previo[0].foto1);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido." }, { status: 400 });

  // destacado = false para que un club borrado no ocupe el hueco del destacado
  const { rowCount } = await query(`UPDATE clubs SET deleted_at = now(), destacado = false WHERE id = $1 AND deleted_at IS NULL`, [id]);
  if (!rowCount) return NextResponse.json({ error: "Club no encontrado." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
