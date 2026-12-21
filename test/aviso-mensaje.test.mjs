import test from "node:test";
import assert from "node:assert/strict";

process.env.DATABASE_URL ??= "postgres://x@localhost/x";
const { puedeRecibirAviso, textoAviso } = await import("../lib/avisoMensaje.js");

const ahora = new Date("2026-12-21T12:00:00Z");
const base = {
  email: "a@b.es", is_demo: false, deleted_at: null, suspended_at: null,
  email_verified_at: "2026-01-01", email_mensajes: true,
  last_active: "2026-12-21T10:00:00Z",
};

test("avisa a un usuario normal que no está conectado", () => {
  assert.equal(puedeRecibirAviso(base, ahora), true);
});

test("no avisa si estuvo activo hace menos de 5 minutos", () => {
  assert.equal(puedeRecibirAviso({ ...base, last_active: "2026-12-21T11:57:00Z" }, ahora), false);
});

test("no avisa si lo desactivó, es demo, está suspendido, borrado o sin verificar", () => {
  assert.equal(puedeRecibirAviso({ ...base, email_mensajes: false }, ahora), false);
  assert.equal(puedeRecibirAviso({ ...base, is_demo: true }, ahora), false);
  assert.equal(puedeRecibirAviso({ ...base, suspended_at: "2026-12-01" }, ahora), false);
  assert.equal(puedeRecibirAviso({ ...base, deleted_at: "2026-12-01" }, ahora), false);
  assert.equal(puedeRecibirAviso({ ...base, email_verified_at: null }, ahora), false);
  assert.equal(puedeRecibirAviso(undefined, ahora), false);
});

test("el email no incluye el texto del mensaje y lleva enlace para desactivarlo", () => {
  const t = textoAviso({ nickRemitente: "MaDi", baseUrl: "https://contactos.turel.es" });
  assert.match(t, /MaDi te ha escrito/);
  assert.match(t, /https:\/\/contactos\.turel\.es\/mensajes/);
  assert.match(t, /https:\/\/contactos\.turel\.es\/ajustes/);
});
