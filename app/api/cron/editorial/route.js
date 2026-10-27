import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { publicarEditorialDelDia, notificarInactivosEnPublicar } from "@/lib/editorial";

// Lo llama el cron del servidor (ver ULTIMO.md):
//   curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://contactos.turel.es/api/cron/editorial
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

  const publicacion = await publicarEditorialDelDia();
  const notificaciones = await notificarInactivosEnPublicar();
  return NextResponse.json({ publicacion, notificaciones });
}
