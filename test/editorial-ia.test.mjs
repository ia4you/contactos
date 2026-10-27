import test from "node:test";
import assert from "node:assert/strict";
import { limpiarTexto, motivoRechazo, generarTextoEditorial } from "../lib/editorial-ia.js";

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
