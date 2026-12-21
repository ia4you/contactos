import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const { rows } = await query(`SELECT email_mensajes FROM users WHERE id = $1`, [session.user.id]);
  return NextResponse.json({ email_mensajes: rows[0]?.email_mensajes ?? true });
}

export async function PATCH(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  if (typeof body?.email_mensajes !== "boolean") {
    return NextResponse.json({ error: "Valor no válido." }, { status: 400 });
  }
  await query(`UPDATE users SET email_mensajes = $1 WHERE id = $2`, [body.email_mensajes, session.user.id]);
  return NextResponse.json({ ok: true, email_mensajes: body.email_mensajes });
}
