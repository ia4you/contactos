import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { COMPLETITUD_SQL, UMBRAL_BUSQUEDA } from "@/lib/completitud";

const TOTAL = 8;
const MINIMO = 3;

// Elegibles como en /api/descubrir, sin descartados ni quien ya tiene mi like
// (POST /api/likes/perfil alterna). Primero los de mayor afinidad (% de mis
// gustos que tiene el candidato, igual que en el perfil) y el resto al azar.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const { rows } = await query(
    `WITH mis AS (SELECT fetiche_id FROM user_fetiches WHERE user_id = $1)
     SELECT * FROM (
       SELECT u.id, u.nick, u.profile_type, u.island, u.verified,
              CASE WHEN u.profile_type::text <> 'pareja' AND u.her_birthdate IS NOT NULL
                   THEN date_part('year', age(u.her_birthdate))::int END AS edad,
              (SELECT p.filename FROM photos p
                 WHERE p.user_id = u.id AND p.status = 'approved' AND p.is_private = false
                 ORDER BY p.is_avatar DESC, p.created_at DESC LIMIT 1) AS filename,
              CASE WHEN (SELECT count(*) FROM mis) = 0 THEN 0
                   ELSE round(100.0 * (SELECT count(*) FROM user_fetiches uf JOIN mis ON mis.fetiche_id = uf.fetiche_id WHERE uf.user_id = u.id)
                                    / (SELECT count(*) FROM mis))::int END AS afinidad
         FROM users u
        WHERE u.deleted_at IS NULL AND u.suspended_at IS NULL
          AND u.email_verified_at IS NOT NULL
          AND u.show_in_search = true
          AND u.id != $1
          AND EXISTS (SELECT 1 FROM photos p WHERE p.user_id = u.id AND p.status = 'approved' AND p.is_private = false)
          AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.blocker_id = $1 AND bl.blocked_id = u.id) OR (bl.blocker_id = u.id AND bl.blocked_id = $1))
          AND NOT EXISTS (SELECT 1 FROM likes l WHERE l.from_id = $1 AND l.to_id = u.id)
          AND NOT EXISTS (SELECT 1 FROM carrusel_descartes d WHERE d.usuario_id = $1 AND d.descartado_id = u.id)
          AND ${COMPLETITUD_SQL} >= ${UMBRAL_BUSQUEDA}
     ) c
     ORDER BY afinidad DESC, random()
     LIMIT ${TOTAL}`,
    [session.user.id]
  );

  if (rows.length < MINIMO) return NextResponse.json({ perfiles: [] });
  return NextResponse.json({ perfiles: rows });
}
