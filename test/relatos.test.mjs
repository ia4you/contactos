import test from "node:test";
import assert from "node:assert/strict";
import { validarRelato, extracto, RELATO_MAX, RELATO_EXTRACTO } from "../lib/relatos.js";

test("validarRelato: 1..10000", () => {
  assert.ok(validarRelato(""));
  assert.ok(validarRelato("   "));
  assert.ok(validarRelato("a".repeat(RELATO_MAX + 1)));
  assert.equal(validarRelato("a"), null);
  assert.equal(validarRelato("a".repeat(RELATO_MAX)), null);
});

test("extracto: corto intacto, largo recortado en palabra con …", () => {
  assert.equal(extracto("hola"), "hola");
  const largo = "palabra ".repeat(200);
  const e = extracto(largo);
  assert.ok(e.endsWith("…") && e.length <= RELATO_EXTRACTO + 1);
  assert.ok(!e.slice(0, -1).endsWith("palabr"));
});
