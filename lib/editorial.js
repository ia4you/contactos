import { pool } from "./db";

const OFICIAL_EMAIL = "oficial@contactos.turel.es";
const TEXTO_PUBLICAR =
  "¿Qué tal tu experiencia hasta ahora? Publicar algo en el muro es una buena forma de que te conozcan.";

// "Hoy" en hora de Canarias, que es la que ven los usuarios.
const INICIO_DIA = `(date_trunc('day', now() AT TIME ZONE 'Atlantic/Canary') AT TIME ZONE 'Atlantic/Canary')`;

async function enTransaccion(clave, fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Dos disparos simultáneos del cron se serializan aquí.
    await client.query("SELECT pg_advisory_xact_lock($1)", [clave]);
    const res = await fn(client);
    await client.query("COMMIT");
    return res;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// Un post oficial al día: el siguiente sin usar (id más bajo). Cuando se
// agotan, se reinicia el ciclo.
export async function publicarEditorialDelDia() {
  return enTransaccion(7001, async (db) => {
    const { rows: of } = await db.query(`SELECT id FROM users WHERE email = $1`, [OFICIAL_EMAIL]);
    if (!of[0]) return { publicado: false, motivo: "no existe la cuenta oficial" };
    const oficialId = of[0].id;

    const { rows: hoy } = await db.query(
      `SELECT 1 FROM publicaciones WHERE user_id = $1 AND created_at >= ${INICIO_DIA} LIMIT 1`,
      [oficialId]
    );
    if (hoy[0]) return { publicado: false, motivo: "ya publicado hoy" };

    const elegir = () =>
      db.query(`SELECT id, texto, imagen FROM contenido_editorial WHERE activo AND usado_en IS NULL ORDER BY id LIMIT 1`);
    let { rows } = await elegir();
    let reiniciado = false;
    if (!rows[0]) {
      await db.query(`UPDATE contenido_editorial SET usado_en = NULL WHERE activo`);
      reiniciado = true;
      ({ rows } = await elegir());
    }
    const fila = rows[0];
    if (!fila) return { publicado: false, motivo: "no hay contenido activo" };

    const { rows: foto } = await db.query(
      `INSERT INTO photos (user_id, filename, status, is_private, is_avatar)
       VALUES ($1, $2, 'approved', false, false) RETURNING id`,
      [oficialId, `/editorial/${fila.imagen}`]
    );
    const { rows: pub } = await db.query(
      `INSERT INTO publicaciones (user_id, tipo, contenido, photo_id) VALUES ($1, 'foto', $2, $3) RETURNING id`,
      [oficialId, fila.texto, foto[0].id]
    );
    await db.query(`UPDATE contenido_editorial SET usado_en = now() WHERE id = $1`, [fila.id]);
    return { publicado: true, publicacion_id: pub[0].id, contenido_id: fila.id, reiniciado };
  });
}

// Una sola vez por usuario con 3 o más días de antigüedad que nunca ha
// publicado en el muro (cuenta cualquier publicación, también las borradas).
export async function notificarInactivosEnPublicar() {
  return enTransaccion(7002, async (db) => {
    const { rows } = await db.query(
      `WITH oficial AS (SELECT id FROM users WHERE email = $1),
       objetivo AS (
         UPDATE users u SET notificado_publicar_en = now()
          WHERE u.notificado_publicar_en IS NULL
            AND u.created_at <= now() - interval '3 days'
            AND u.email_verified_at IS NOT NULL
            AND u.deleted_at IS NULL AND u.suspended_at IS NULL
            AND u.id NOT IN (SELECT id FROM oficial)
            AND NOT EXISTS (SELECT 1 FROM publicaciones p WHERE p.user_id = u.id)
          RETURNING u.id
       )
       INSERT INTO notificaciones (user_id, tipo, from_user_id)
       SELECT o.id, 'sugerencia_publicar', (SELECT id FROM oficial) FROM objetivo o
       RETURNING 1`,
      [OFICIAL_EMAIL]
    );
    return { notificados: rows.length, texto: TEXTO_PUBLICAR };
  });
}
