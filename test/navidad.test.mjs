import test from "node:test";
import assert from "node:assert/strict";

const { esNavidad } = await import("../lib/navidad.js");

test("temporada navideña: del 4 de diciembre al 6 de enero", () => {
  assert.equal(esNavidad(new Date(2026, 11, 3, 23, 59)), false);
  assert.equal(esNavidad(new Date(2026, 11, 4)), true);
  assert.equal(esNavidad(new Date(2027, 0, 6, 23, 59)), true);
  assert.equal(esNavidad(new Date(2027, 0, 7)), false);
});
