import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import { requireAdmin } from "@/lib/adminAuth";
import { query } from "@/lib/db";
import { ISLANDS } from "@/lib/constants";
import { OFICIAL_EMAIL, leerFormulario, validarEvento, guardarFotoEvento } from "@/lib/eventosAdmin";

export const runtime = "nodejs";

const COLUMNAS = `e.id, e.titulo, e.descripcion, e.isla, e.lugar, e.fecha_evento, e.aforo, e.tipo, e.foto, e.created_at,
                  u.nick AS organizador_nick, (u.email = '${OFICIAL_EMAIL}') AS oficial`;

export async function GET(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  const isla = req.nextUrl.searchParams.get("isla");
  const valores = [];
  let filtro = "";
  if (isla && ISLANDS.some((i) => i.value === isla)) {
    valores.push(isla);
    filtro = "AND e.isla = $1";
  }
  const { rows } = await query(
    `SELECT ${COLUMNAS} FROM eventos e JOIN users u ON u.id = e.user_id
      WHERE e.deleted_at IS NULL ${filtro} ORDER BY e.fecha_evento ASC LIMIT 300`,
    valores
  );
  return NextResponse.json({ eventos: rows });
}

// Crea un evento oficial: el organizador es la cuenta «Contactos Liberales».
export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  let campo, archivo;
  try {
    ({ campo, archivo } = await leerFormulario(req));
  } catch (err) {
    console.error("Error al leer el formulario del evento:", err);
    return NextResponse.json({ error: "No se pudo procesar la solicitud. Foto máx. 5MB, formatos jpg/png/webp." }, { status: 400 });
  }
  const descartar = () => (archivo ? fs.unlink(archivo.filepath).catch(() => {}) : null);

  const { datos, error: errVal } = validarEvento(campo, { exigirFutura: true });
  if (errVal) {
    await descartar();
    return NextResponse.json({ error: errVal }, { status: 400 });
  }
  const { rows: of } = await query(`SELECT id FROM users WHERE email = $1`, [OFICIAL_EMAIL]);
  if (!of[0]) {
    await descartar();
    return NextResponse.json({ error: "No existe la cuenta oficial (ejecuta scripts/add-editorial.sql)." }, { status: 500 });
  }

  let foto = null;
  if (archivo) {
    try {
      foto = await guardarFotoEvento(archivo);
    } catch (err) {
      console.error("Error al procesar la foto del evento:", err);
      return NextResponse.json({ error: "No se pudo procesar la foto." }, { status: 400 });
    }
  }

  const { rows } = await query(
    `INSERT INTO eventos (user_id, titulo, descripcion, isla, lugar, fecha_evento, aforo, tipo, foto)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [of[0].id, datos.titulo, datos.descripcion, datos.isla, datos.lugar, datos.fecha, datos.aforo, datos.tipo, foto]
  );
  return NextResponse.json({ id: rows[0].id });
}
