import { query } from "./db";
import { mailer } from "./mailer";

// Si el destinatario ha estado activo en la web hace menos de esto, ya verá
// el aviso dentro de la web: no se le manda email.
export const MINUTOS_ACTIVO = 5;
// Como mucho un email por conversación cada este número de horas.
export const HORAS_ENTRE_AVISOS = 6;

// Decide, sin tocar la base de datos, si un destinatario puede recibir el aviso.
export function puedeRecibirAviso(dest, ahora = new Date()) {
  if (!dest || !dest.email) return false;
  if (dest.is_demo || dest.deleted_at || dest.suspended_at) return false;
  if (!dest.email_verified_at) return false;
  if (dest.email_mensajes === false) return false;
  if (dest.last_active) {
    const minutos = (ahora - new Date(dest.last_active)) / 60000;
    if (minutos < MINUTOS_ACTIVO) return false;
  }
  return true;
}

// Texto del email. Discreto a propósito: no incluye el contenido del mensaje.
export function textoAviso({ nickRemitente, baseUrl }) {
  return [
    `${nickRemitente} te ha escrito un mensaje en contactos.turel.es.`,
    "",
    "Entra para leerlo y contestar:",
    `${baseUrl}/mensajes`,
    "",
    "Si no quieres recibir estos avisos, puedes desactivarlos en Ajustes > Notificaciones:",
    `${baseUrl}/ajustes`,
  ].join("\n");
}

// Envía el aviso si corresponde. Nunca lanza error: un fallo del correo no
// debe impedir que el mensaje se guarde.
export async function avisarMensajePorEmail({ toUserId, fromUserId, conversacionId }) {
  try {
    const { rows } = await query(
      `SELECT d.email, d.is_demo, d.deleted_at, d.suspended_at, d.email_verified_at,
              d.email_mensajes, d.last_active, r.nick AS remitente_nick
         FROM users d, users r
        WHERE d.id = $1 AND r.id = $2`,
      [toUserId, fromUserId]
    );
    const dest = rows[0];
    if (!puedeRecibirAviso(dest)) return false;

    // Reserva el aviso de forma atómica: solo entra si nunca se avisó por
    // esta conversación o si el último aviso fue hace más de HORAS_ENTRE_AVISOS.
    const { rows: reserva } = await query(
      `INSERT INTO email_avisos_mensajes (user_id, conversacion_id, enviado_at)
       VALUES ($1, $2, now())
       ON CONFLICT (user_id, conversacion_id) DO UPDATE SET enviado_at = now()
         WHERE email_avisos_mensajes.enviado_at < now() - make_interval(hours => $3)
       RETURNING enviado_at`,
      [toUserId, conversacionId, HORAS_ENTRE_AVISOS]
    );
    if (!reserva[0]) return false;

    await mailer.sendMail({
      from: process.env.SMTP_FROM,
      to: dest.email,
      subject: "Tienes un mensaje nuevo en contactos.turel.es",
      text: textoAviso({ nickRemitente: dest.remitente_nick, baseUrl: process.env.NEXTAUTH_URL }),
    });
    return true;
  } catch (err) {
    console.error("Error al enviar aviso de mensaje por email:", err);
    return false;
  }
}
