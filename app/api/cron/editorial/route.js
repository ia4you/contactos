import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { generarTextoEditorial } from "@/lib/editorial-ia";
import { query } from "@/lib/db";
import { publicarEditorialDelDia, notificarInactivosEnPublicar } from "@/lib/editorial";

// Lo llama el cron del servidor (ver ULTIMO.md):
//   curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://contactos.turel.es/api/cron/editorial
//   (modo prueba, sin publicar: añade ?probar=1)
// Es idempotente: se puede lanzar varias veces al día.
export async function POST(req) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) {
    return NextResponse.json({ error: "CRON_SECRET no configurado." }, { status: 503 });
  }
  const recibido = Buffer.from(req.headers.get("authorization") || "");
  const esperado = Buffer.from(`Bearer ${secreto}`);
  if (recibido.length !== esperado.length || !timingSafeEqual(recibido, esperado)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  // Modo prueba: ?probar=1 genera un texto con Groq y lo devuelve sin publicar
  // ni tocar nada (gasta una petición a Groq).
  const params = new URL(req.url).searchParams;
  if (params.get("probar") === "1") {
    const cat = params.get("categoria"); // 0-4, opcional; también ?lugar=<nombre exacto de la lista> (solo categoría 3)
    const { rows } = await query(`SELECT id FROM users WHERE email = 'oficial@contactos.turel.es'`);
    return NextResponse.json({ prueba: await generarTextoEditorial(rows[0]?.id, cat === null ? undefined : Number(cat), params.get("lugar") || undefined) });
  }

  const publicacion = await publicarEditorialDelDia();
  const notificaciones = await notificarInactivosEnPublicar();
  return NextResponse.json({ publicacion, notificaciones });
}
