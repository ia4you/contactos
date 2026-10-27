import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import { requireAdmin } from "@/lib/adminAuth";
import { query } from "@/lib/db";
import { leerFormulario, validarEvento, guardarFotoEvento, borrarFotoEvento } from "@/lib/eventosAdmin";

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

  const { rows: previo } = await query(`SELECT foto FROM eventos WHERE id = $1 AND deleted_at IS NULL`, [id]);
  if (!previo[0]) {
    await descartar();
    return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  }
  const { datos, error: errVal } = validarEvento(campo, { exigirFutura: false });
  if (errVal) {
    await descartar();
    return NextResponse.json({ error: errVal }, { status: 400 });
  }

  let foto = previo[0].foto;
  if (archivo) {
    try {
      foto = await guardarFotoEvento(archivo);
    } catch {
      return NextResponse.json({ error: "No se pudo procesar la foto." }, { status: 400 });
    }
  } else if (campo("quitarFoto") === "true") {
    foto = null;
  }

  await query(
    `UPDATE eventos SET titulo=$1, descripcion=$2, isla=$3, lugar=$4, fecha_evento=$5, aforo=$6, tipo=$7, foto=$8 WHERE id=$9`,
    [datos.titulo, datos.descripcion, datos.isla, datos.lugar, datos.fecha, datos.aforo, datos.tipo, foto, id]
  );
  if (foto !== previo[0].foto) await borrarFotoEvento(previo[0].foto);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido." }, { status: 400 });

  const { rowCount } = await query(`UPDATE eventos SET deleted_at = now() WHERE id = $1 AND deleted_at IS NULL`, [id]);
  if (!rowCount) return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
