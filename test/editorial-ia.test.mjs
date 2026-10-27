import test from "node:test";
import assert from "node:assert/strict";
import { limpiarTexto, motivoRechazo, generarTextoEditorial, LUGARES } from "../lib/editorial-ia.js";

test("limpiarTexto quita comillas y prefijos", () => {
  assert.equal(limpiarTexto('  "Post: Sé sincero/a en tu perfil."  '), "Sé sincero/a en tu perfil.");
});

test("motivoRechazo filtra longitud y palabras prohibidas", () => {
  assert.equal(motivoRechazo("Sé tú mismo/a desde el primer mensaje, siempre. Un perfil sincero ahorra malentendidos y hace que las conversaciones empiecen mejor."), null);
  assert.equal(motivoRechazo("Hola"), "demasiado corto");
  assert.equal(motivoRechazo("a".repeat(400)), "demasiado largo");
  assert.equal(motivoRechazo("Encuentros garantizados para todos los miembros de la comunidad, sin excepción y sin necesidad de escribir nada antes."), "palabra prohibida");
});

test("sin GROQ_API_KEY devuelve error en vez de lanzar", async () => {
  delete process.env.GROQ_API_KEY;
  const r = await generarTextoEditorial(1);
  assert.match(r.error, /GROQ_API_KEY/);
});

const BASE = "Un martes de viento con el paseo casi vacío da para charlar sin prisa, y para escribir a alguien con algo concreto del perfil.";

test("motivoRechazo: emojis, primera persona y lugares", () => {
  assert.equal(motivoRechazo(BASE), null);
  assert.equal(motivoRechazo("¿Qué detalle te hace sentir cómodo al conocer a alguien? Cuéntanoslo en comentarios, con calma y sin presiones de ningún tipo."), null);
  assert.equal(motivoRechazo(BASE + " Y muestra tu documento si te lo piden."), "menciona verificación o documentos");
  assert.equal(motivoRechazo(BASE + " Y pasea por sus callecitas."), "giro cursi prohibido");
  assert.equal(motivoRechazo(BASE + " 🌅"), "emoji");
  assert.equal(motivoRechazo(BASE + " ;)"), "emoji");
  assert.equal(motivoRechazo(BASE + " Suelta un mensaje y quedamos."), "primera persona de la cuenta");
  assert.match(motivoRechazo(BASE + " Hay un plan en el Charco de San Lorenzo."), /lugar no válido/);
  assert.equal(motivoRechazo(`Un paseo por Las Canteras sin prisa, y luego escribir a alguien con algo concreto del perfil. Así empieza bien.`, "Las Canteras"), null);
  assert.equal(motivoRechazo(BASE, "Las Canteras"), "lugar no incluido tal cual");
  assert.equal(motivoRechazo("Una mañana en la playa de Santa Cruz de La Palma invita a charlar con calma, y a escribir a alguien con algo concreto del perfil.", "Santa Cruz de La Palma"), "llama playa a un sitio que no lo es");
  assert.equal(motivoRechazo("Un paseo por Santa Cruz de La Palma invita a charlar con calma, y a escribir a alguien con algo concreto de su perfil.", "Santa Cruz de La Palma"), null);
});

test("hay 16 lugares, 2 por cada una de las 8 islas", () => {
  const por = {};
  for (const l of LUGARES) por[l.isla] = (por[l.isla] || 0) + 1;
  assert.equal(LUGARES.length, 16);
  assert.deepEqual(Object.values(por), Array(8).fill(2));
});
