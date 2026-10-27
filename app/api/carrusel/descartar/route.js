import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = Number(body?.id);
  const meId = Number(session.user.id);
  if (!Number.isInteger(id) || id === meId) {
    return NextResponse.json({ error: "Usuario inválido." }, { status: 400 });
  }

  await query(
    `INSERT INTO carrusel_descartes (usuario_id, descartado_id)
     SELECT $1, id FROM users WHERE id = $2
     ON CONFLICT DO NOTHING`,
    [meId, id]
  );
  return NextResponse.json({ ok: true });
}
