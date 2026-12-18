import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/adminAuth";

const LIMITE = 50;

// Filtro del panel: ?estado=todas|activas|suspendidas|pendientes
const FILTROS = {
  todas: "TRUE",
  activas: "u.deleted_at IS NULL AND u.suspended_at IS NULL",
  suspendidas: "u.suspended_at IS NOT NULL",
  pendientes: "u.deleted_at IS NOT NULL AND u.suspended_at IS NULL",
};

export async function GET(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  const offset = Math.max(0, Number(req.nextUrl.searchParams.get("offset")) || 0);
  const filtro = FILTROS[req.nextUrl.searchParams.get("estado")] ?? FILTROS.todas;

  // Búsqueda por nick (?q=), sin distinguir mayúsculas. Se escapan % y _ para
  // que se busquen como texto normal y no como comodines de LIKE.
  const q = (req.nextUrl.searchParams.get("q") || "").trim().slice(0, 50);
  const patron = q ? `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%` : null;

  const { rows } = await query(
    `SELECT u.id, u.nick, u.island, u.profile_type, u.created_at, u.last_active, u.deleted_at, u.role,
            u.suspended_at, u.suspended_reason,
            (SELECT count(*)::int FROM photos WHERE user_id = u.id AND status = 'approved') AS fotos_count,
            EXISTS (SELECT 1 FROM photos WHERE user_id = u.id AND is_avatar AND status = 'approved') AS tiene_avatar
       FROM users u
      WHERE ${filtro}
        AND ($3::text IS NULL OR u.nick ILIKE $3)
      ORDER BY u.created_at DESC
      LIMIT $1 OFFSET $2`,
    [LIMITE + 1, offset, patron]
  );

  const hasMore = rows.length > LIMITE;
  const usuarios = rows.slice(0, LIMITE);

  return NextResponse.json({ usuarios, hasMore });
}
