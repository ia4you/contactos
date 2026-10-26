import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { COMPLETITUD_SQL, UMBRAL_BUSQUEDA } from "@/lib/completitud";

const LIMITE = 20;

// Muestra aleatoria con las mismas reglas de visibilidad que /api/buscar.
// Se excluye a quien ya tiene mi like porque POST /api/likes/perfil alterna
// (un segundo like lo quitaría). Los "pasar" no se guardan.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { rows } = await query(
    `SELECT u.id, u.nick, u.profile_type, u.island, u.verified, u.last_active, u.show_last_seen, u.is_demo, u.badge_especial,
            (SELECT p.filename FROM photos p
               WHERE p.user_id = u.id AND p.status = 'approved' AND p.is_private = false
               ORDER BY p.is_avatar DESC, p.created_at DESC
               LIMIT 1) AS filename,
            COALESCE((SELECT array_agg(f.nombre) FROM (
               SELECT f.nombre FROM user_fetiches uf JOIN fetiches f ON f.id = uf.fetiche_id
                WHERE uf.user_id = u.id ORDER BY random() LIMIT 3) f), '{}') AS gustos
       FROM users u
      WHERE u.deleted_at IS NULL AND u.suspended_at IS NULL
        AND u.email_verified_at IS NOT NULL
        AND u.show_in_search = true
        AND u.id != $1
        AND EXISTS (SELECT 1 FROM photos p WHERE p.user_id = u.id AND p.status = 'approved' AND p.is_private = false)
        AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.blocker_id = $1 AND bl.blocked_id = u.id) OR (bl.blocker_id = u.id AND bl.blocked_id = $1))
        AND NOT EXISTS (SELECT 1 FROM likes l WHERE l.from_id = $1 AND l.to_id = u.id)
        AND ${COMPLETITUD_SQL} >= ${UMBRAL_BUSQUEDA}
      ORDER BY random()
      LIMIT ${LIMITE}`,
    [session.user.id]
  );

  return NextResponse.json({ perfiles: rows });
}
