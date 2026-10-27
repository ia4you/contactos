import { query } from "./db";
import { contieneVulgaridad } from "./filtroVulgar";

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
// Configurable con GROQ_MODEL. Probados con la clave del proyecto:
// llama-3.3-70b-versatile no existe para ella (404); gpt-oss-20b inventa
// lugares y palabras; qwen mete errores y bloques <think>; gpt-oss-120b es el
// que mejor español da. Si Groq lo retira o renombra, cambiar la variable.
const MODELO_POR_DEFECTO = "openai/gpt-oss-120b";
const TIMEOUT_MS = 15000;
const MIN = 80;
const MAX = 320;

// Una categoría por día: rota según el nº de posts oficiales, así nunca se
// repite la misma dos días seguidos.
export const CATEGORIAS = [
  "Pregunta rompehielo a la comunidad: invita a responder en los comentarios sobre gustos, anécdotas o preferencias (nada sexual explícito).",
  "Consejo práctico sobre el perfil, las fotos, la verificación, la comunicación o los primeros mensajes.",
  "Recordatorio de buenas prácticas: respeto, consentimiento, bloquear o reportar cuando haga falta, paciencia con los tiempos del otro.",
  "Mención local: algo ligado a Canarias (una isla, el clima, una costumbre, un sitio cotidiano) conectado de forma natural con conocer gente o quedar.",
  "Reflexión breve sobre las conexiones entre personas, cercana y con los pies en el suelo; que no suene a frase motivacional de calendario.",
];

// Se sugiere uno al azar para que los posts locales no repitan siempre el mismo sitio.
const LUGARES = [
  "Las Canteras (Las Palmas)", "Maspalomas", "el Teide", "Las Teresitas (Tenerife)", "Corralejo (Fuerteventura)",
  "La Graciosa", "Puerto de la Cruz", "Playa Blanca (Lanzarote)", "La Laguna", "Mogán", "Garachico",
  "La Palma y sus miradores", "La Gomera y el Garajonay", "El Hierro", "el Barrio de Vegueta", "Arrecife",
];

const ESCENAS = [
  "una mañana en la playa", "el mediodía en una terraza", "una noche de verano", "un día de viento", "una terraza cualquiera",
  "un paseo por el casco antiguo", "un trayecto en guagua", "un mercadillo de fin de semana", "una playa sin mencionar la hora del día",
  "un día nublado", "un café a media tarde", "una excursión a la montaña",
];

const EJEMPLOS = `Ejemplos de posts BUENOS (tono y variedad; no los copies):
1. Domingo de playa y terraza. Pues nada, cuéntanos: ¿eres de quedar con calma a tomar algo primero o prefieres que la cosa fluya sobre la marcha? Aquí caben las dos formas, solo que conviene decirlo claro desde el principio.
2. Si tu foto principal es de hace tres veranos, igual ya toca cambiarla. Una foto reciente, con buena luz y en la que se te vea la cara genera mucha más confianza que cualquier descripción larga.
3. Un "no, gracias" o un "ahora no" también es una respuesta, y merece un trato amable. Y si alguien no respeta tus límites, bloquear y reportar está ahí para usarlo sin pensárselo dos veces.
4. Un martes de viento en Las Canteras, con el paseo casi vacío, da para charlar sin prisa. Qué tal mago/a, ¿cuál es ese rincón de tu isla al que llevarías a alguien que acabas de conocer?
5. Antes de escribir a alguien, dale un vistazo a su perfil: un viaje, una música, un sitio que los dos conocéis. Un primer mensaje con algo concreto funciona mucho mejor que un "hola" a secas.`;

const SISTEMA = `Eres la cuenta oficial de "Contactos Liberales", una comunidad de contactos para adultos liberales y swingers de Canarias. Escribes UN post para el muro, dirigido a toda la comunidad.
- Tono cercano, natural y adulto, en español de Canarias: un canarismo ocasional (guagua, pues nada, qué tal mago/a...) solo cuando salga natural, no en cada post.
- Entre 120 y 300 caracteres: 2 o 3 frases, no tiene por qué ser una sola.
- Nunca sexual explícito ni groserías, nunca menciones a menores, nunca prometas encuentros garantizados.
- Evita muletillas genéricas como "buena vibra", "a conectar", "¡Anímate!", "¡Que no te lo cuenten!" y los signos de exclamación en cadena. Sin emojis ni emoticonos tipo ";)" (como mucho un emoji, y casi nunca).
- No inventes nada: solo lugares reales y muy conocidos de Canarias, y expresiones que existan de verdad en español. Si dudas, no lo pongas.
- Tono directo y conversacional, como hablaría una persona real, no publicidad turística ni poesía. Frases sencillas, sin metáforas rebuscadas ni palabras raras.
- Evita estos giros y cualquier parecido: "la ola del encuentro", "que la química se descubra por sí misma", "callecitas", "déjate sorprender", y en general metáforas floridas sobre "la conexión", "la magia", "el destino", "la chispa" o "las puertas que se abren".
- Nada de atardeceres: no menciones atardecer, puesta de sol, "el sol se cuela", "cae la tarde" ni fórmulas equivalentes, salvo que la categoría de hoy lo permita expresamente.
- Varía la estructura: NO empieces siempre con una pregunta retórica tipo "¿Ya tienes...?". Alterna entre afirmación, anécdota, consejo directo o pregunta final.
- No repitas ni parafrasees de cerca los textos anteriores que se te indican.
- Responde SOLO con el texto del post, sin comillas, sin título y sin explicaciones.

${EJEMPLOS}`;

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
// `categoria` (0-4) fuerza una categoría (modo prueba); si no, la del día.
async function intentar(oficialId, categoria) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return { error: "GROQ_API_KEY no configurada" };

  try {
    const { rows } = await query(
      `SELECT contenido FROM publicaciones
        WHERE user_id = $1 AND contenido IS NOT NULL ORDER BY created_at DESC LIMIT 5`,
      [oficialId]
    );
    const { rows: cuenta } = await query(`SELECT count(*)::int AS n FROM publicaciones WHERE user_id = $1`, [oficialId]);
    const tema = CATEGORIAS[Number.isInteger(categoria) ? categoria % CATEGORIAS.length : cuenta[0].n % CATEGORIAS.length];
    const pick = (l) => l[Math.floor(Math.random() * l.length)];
    const esLocal = tema === CATEGORIAS[3];
    const extra = esLocal
      ? `Ambiéntalo en ${pick(LUGARES)} y en esta escena: ${pick(ESCENAS)}. El atardecer solo si de verdad encaja, y casi nunca.`
      : "No menciones atardecer, puesta de sol ni \"el sol se cuela\".";
    const previos = rows.map((r) => `- ${r.contenido}`).join("\n") || "(ninguno todavía)";

    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || MODELO_POR_DEFECTO,
        temperature: 0.9,
        // Modelo razonador: sin "low" gasta los tokens pensando y content sale vacío.
        reasoning_effort: "low",
        max_tokens: 700,
        messages: [
          { role: "system", content: SISTEMA },
          { role: "user", content: `Categoría de hoy: ${tema}\n${extra}\n\nÚltimos textos publicados (no los repitas ni empieces igual):\n${previos}\n\nEscribe el post de hoy.` },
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

// Hasta 2 intentos si el texto sale vacío o el filtro lo rechaza (p. ej. se
// pasa de longitud); errores de red/HTTP no se reintentan.
export async function generarTextoEditorial(oficialId, categoria) {
  let r = await intentar(oficialId, categoria);
  if (r.error && /rechazado|vacía/.test(r.error)) r = await intentar(oficialId, categoria);
  return r;
}
