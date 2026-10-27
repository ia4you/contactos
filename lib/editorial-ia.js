import { query } from "./db";
import { contieneVulgaridad } from "./filtroVulgar";

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
// Configurable con GROQ_MODEL. Es el mismo modelo que ya usa la moderación
// (lib/moderacionIA.js) y se sabe que la clave del proyecto tiene acceso:
// llama-3.3-70b-versatile devolvió 404 con esa clave. Si Groq lo retira o
// renombra, basta con cambiar la variable de entorno.
const MODELO_POR_DEFECTO = "openai/gpt-oss-20b";
const TIMEOUT_MS = 15000;
const MIN = 20;
const MAX = 280;

const SISTEMA = `Eres la cuenta oficial de "Contactos Liberales", una red social de contactos y citas para adultos en Canarias. Escribe UN post breve para el muro de la comunidad.
- Tono cercano y natural, en español de Canarias, sin emojis excesivos (como mucho uno).
- 1 o 2 frases, máximo 220 caracteres.
- Puede ser un consejo, una pregunta para romper el hielo o un recordatorio de buenas prácticas (sinceridad en el perfil, fotos claras, respeto a los tiempos del otro, bloquear o reportar si hace falta...).
- Nunca sexual explícito, nunca menciones a menores, nunca prometas encuentros garantizados.
- No repitas ni parafrasees de cerca los textos anteriores que se te indican.
- Responde SOLO con el texto del post, sin comillas, sin título y sin explicaciones.`;

// Quita comillas, prefijos tipo "Post:" y espacios raros.
export function limpiarTexto(t) {
  const comillas = /^["“”«»'‘’\s]+|["“”«»'‘’\s]+$/g;
  return String(t || "")
    .replace(comillas, "")
    .replace(/^(post|texto|publicación)\s*:\s*/i, "")
    .replace(comillas, "")
    .replace(/\s+/g, " ")
    .trim();
}

// null si pasa; si no, el motivo del rechazo.
export function motivoRechazo(texto) {
  if (texto.length < MIN) return "demasiado corto";
  if (texto.length > MAX) return "demasiado largo";
  if (contieneVulgaridad(texto)) return "vulgaridad";
  if (/\b(menor(es)?|niñ[oa]s?|adolescentes?|garantizad[oa]s?|garantizamos)\b/i.test(texto)) return "palabra prohibida";
  return null;
}

// Devuelve { texto } o { error } sin lanzar nunca: el llamador cae al respaldo.
export async function generarTextoEditorial(oficialId) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return { error: "GROQ_API_KEY no configurada" };

  try {
    const { rows } = await query(
      `SELECT contenido FROM publicaciones
        WHERE user_id = $1 AND contenido IS NOT NULL ORDER BY created_at DESC LIMIT 5`,
      [oficialId]
    );
    const previos = rows.map((r) => `- ${r.contenido}`).join("\n") || "(ninguno todavía)";

    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || MODELO_POR_DEFECTO,
        temperature: 0.9,
        // Modelo razonador: sin "low" gasta los tokens pensando y content sale vacío.
        reasoning_effort: "low",
        max_tokens: 500,
        messages: [
          { role: "system", content: SISTEMA },
          { role: "user", content: `Últimos textos publicados (no los repitas):\n${previos}\n\nEscribe el post de hoy.` },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const detalle = await res.json().then((d) => d?.error?.message).catch(() => null);
      return { error: `Groq respondió ${res.status}${detalle ? `: ${detalle}` : ""}` };
    }

    const data = await res.json();
    const texto = limpiarTexto(data?.choices?.[0]?.message?.content);
    if (!texto) return { error: "respuesta vacía" };
    const motivo = motivoRechazo(texto);
    if (motivo) return { error: `texto rechazado (${motivo})`, texto };
    return { texto };
  } catch (err) {
    return { error: err?.name === "TimeoutError" ? "timeout" : `fallo de red: ${err?.message}` };
  }
}
