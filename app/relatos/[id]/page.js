import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { query } from "@/lib/db";
import { RelatoDetalle } from "./RelatoDetalle";

// Permalink de lectura completa. No está en ningún menú: se llega desde «Leer más».
export default async function Relato({ params }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const { rows } = await query(
    `SELECT p.id, p.tipo, p.contenido, p.imagen, p.created_at,
            u.id AS user_id, u.nick, u.profile_type, u.island, u.last_active, u.show_last_seen, u.badge_especial,
            (SELECT filename FROM photos WHERE user_id = u.id AND is_avatar = true AND status = 'approved' LIMIT 1) AS avatar_filename,
            (SELECT count(*)::int FROM publicacion_likes pl WHERE pl.publicacion_id = p.id) AS likes_count,
            (SELECT count(*)::int FROM comentarios c WHERE c.publicacion_id = p.id AND c.deleted_at IS NULL) AS comentarios_count,
            EXISTS (SELECT 1 FROM publicacion_likes pl2 WHERE pl2.publicacion_id = p.id AND pl2.user_id = $2) AS me_gusta
       FROM publicaciones p
       JOIN users u ON u.id = p.user_id
      WHERE p.id = $1 AND p.tipo = 'relato' AND p.deleted_at IS NULL
        AND u.deleted_at IS NULL AND u.suspended_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.blocker_id = $2 AND bl.blocked_id = u.id) OR (bl.blocker_id = u.id AND bl.blocked_id = $2))`,
    [id, session.user.id]
  );
  if (!rows[0]) notFound();

  const p = rows[0];
  return <RelatoDetalle publicacion={{ ...p, created_at: p.created_at.toISOString(), last_active: p.last_active?.toISOString?.() ?? p.last_active }} usuarioActualId={session.user.id} />;
}
