"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ISLANDS } from "@/lib/constants";
import { EmptyState } from "../components/EmptyState";
import { useConfirmar } from "../components/Confirmar";

const ISLAND_LABEL = Object.fromEntries(ISLANDS.map((i) => [i.value, i.label]));
const VACIO = { id: null, nombre: "", descripcion: "", isla: "gran_canaria", horario: "", enlace: "", destacado: false, foto: null };

export function AdminClubs() {
  const confirmar = useConfirmar();
  const [clubs, setClubs] = useState(null);
  const [filtroIsla, setFiltroIsla] = useState("");
  const [form, setForm] = useState(VACIO);
  const [archivo, setArchivo] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [quitarFoto, setQuitarFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const inputFileRef = useRef(null);

  function cargar() {
    const qs = filtroIsla ? `?isla=${filtroIsla}` : "";
    fetch(`/api/admin/clubs${qs}`)
      .then((r) => r.json())
      .then((d) => setClubs(d.clubs || []))
      .catch(() => setClubs([]));
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtroIsla]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function limpiar() {
    setForm(VACIO);
    setArchivo(null);
    setPreviewUrl(null);
    setQuitarFoto(false);
    setError("");
    if (inputFileRef.current) inputFileRef.current.value = "";
  }

  function editar(c) {
    setForm({
      id: c.id,
      nombre: c.nombre,
      descripcion: c.descripcion || "",
      isla: c.isla,
      horario: c.horario || "",
      enlace: c.web || "",
      destacado: c.destacado,
      foto: c.foto1,
    });
    setArchivo(null);
    setPreviewUrl(null);
    setQuitarFoto(false);
    setError("");
    if (inputFileRef.current) inputFileRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function seleccionarArchivo(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setArchivo(f);
    setQuitarFoto(false);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
  }

  async function guardar() {
    if (!form.nombre.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }
    setGuardando(true);
    setError("");
    const body = new FormData();
    body.append("nombre", form.nombre.trim());
    body.append("descripcion", form.descripcion.trim());
    body.append("isla", form.isla);
    body.append("horario", form.horario.trim());
    body.append("enlace", form.enlace.trim());
    body.append("destacado", String(form.destacado));
    if (archivo) body.append("file", archivo);
    if (quitarFoto) body.append("quitarFoto", "true");

    const res = await fetch(form.id ? `/api/admin/clubs/${form.id}` : "/api/admin/clubs", {
      method: form.id ? "PATCH" : "POST",
      body,
    });
    const data = await res.json().catch(() => null);
    setGuardando(false);
    if (!res.ok) {
      setError(data?.error || "No se pudo guardar el club.");
      return;
    }
    limpiar();
    cargar();
  }

  async function eliminar(c) {
    if (!(await confirmar({ mensaje: `¿Eliminar «${c.nombre}»?`, detalle: "Dejará de verse en Clubs.", accion: "Eliminar" }))) return;
    setClubs((prev) => prev.filter((x) => x.id !== c.id));
    await fetch(`/api/admin/clubs/${c.id}`, { method: "DELETE" });
    if (form.id === c.id) limpiar();
  }

  const campo = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fotoVisible = previewUrl || (!quitarFoto && form.foto);

  return (
    <div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--r-card)", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 className="heading" style={{ fontSize: 22, color: "var(--text)" }}>
            {form.id ? "Editar club" : "Nuevo club"}
          </h2>
          {form.id && (
            <button type="button" onClick={limpiar} className="btn-outline-gold" style={{ fontSize: 12, padding: "6px 12px" }}>
              Cancelar edición
            </button>
          )}
        </div>

        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          <label>
            <span className="label-field">Nombre</span>
            <input type="text" maxLength={100} value={form.nombre} onChange={campo("nombre")} className="input-field" />
          </label>
          <label>
            <span className="label-field">Descripción</span>
            <textarea rows={4} value={form.descripcion} onChange={campo("descripcion")} className="input-field" style={{ resize: "vertical" }} />
          </label>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <label style={{ flex: "1 1 200px" }}>
              <span className="label-field">Isla</span>
              <select value={form.isla} onChange={campo("isla")} className="input-field">
                {ISLANDS.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ flex: "2 1 240px" }}>
              <span className="label-field">Horario (opcional)</span>
              <input type="text" maxLength={150} placeholder="Viernes y sábados de 22:00 a 04:00" value={form.horario} onChange={campo("horario")} className="input-field" />
            </label>
          </div>
          <label>
            <span className="label-field">Enlace externo (opcional)</span>
            <input type="text" maxLength={200} placeholder="www.miclub.es" value={form.enlace} onChange={campo("enlace")} className="input-field" />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <input type="checkbox" checked={form.destacado} onChange={(e) => setForm((f) => ({ ...f, destacado: e.target.checked }))} />
            <span style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)" }}>Destacado (solo uno a la vez: sustituye al actual)</span>
          </label>

          <label>
            <span className="label-field">Imagen</span>
            <input ref={inputFileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={seleccionarArchivo} />
          </label>
          {fotoVisible && (
            <div>
              <div style={{ position: "relative", width: 240, aspectRatio: "16 / 9", overflow: "hidden", border: "1px solid var(--line)", borderRadius: "var(--r-foto)" }}>
                <Image sizes="240px" src={previewUrl || form.foto} alt="" fill unoptimized style={{ objectFit: "cover" }} />
              </div>
              {!previewUrl && form.id && (
                <button type="button" onClick={() => setQuitarFoto(true)} className="btn-outline-gold" style={{ marginTop: 8, fontSize: 12, padding: "6px 12px" }}>
                  Quitar imagen
                </button>
              )}
            </div>
          )}

          {error && <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--danger)" }}>{error}</p>}

          <div>
            <button type="button" onClick={guardar} disabled={guardando} className="btn-gold">
              {guardando ? "Guardando…" : form.id ? "Guardar cambios" : "Crear club"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <h2 className="heading" style={{ fontSize: 22, color: "var(--text)" }}>
            Clubs
          </h2>
          <select value={filtroIsla} onChange={(e) => setFiltroIsla(e.target.value)} className="input-field" style={{ width: "auto" }} aria-label="Filtrar por isla">
            <option value="">Todas las islas</option>
            {ISLANDS.map((i) => (
              <option key={i.value} value={i.value}>
                {i.label}
              </option>
            ))}
          </select>
        </div>

        {clubs === null ? (
          <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text-muted)" }}>Cargando…</p>
        ) : clubs.length === 0 ? (
          <EmptyState texto="No hay clubs" />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {clubs.map((c) => (
              <div
                key={c.id}
                style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--r-foto)", padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)" }}>{c.nombre}</p>
                    {c.destacado && <span className="badge-gold" style={{ fontSize: 12 }}>Destacado</span>}
                  </div>
                  <p style={{ marginTop: 4, fontFamily: "var(--font-body)", fontSize: 12, color: "var(--text-muted)" }}>
                    {ISLAND_LABEL[c.isla]}
                    {c.horario ? ` · ${c.horario}` : ""}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button type="button" onClick={() => editar(c)} className="btn-outline-gold" style={{ fontSize: 12, padding: "8px 14px" }}>
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => eliminar(c)}
                    className="btn-outline-gold"
                    style={{ fontSize: 12, padding: "8px 14px", borderColor: "var(--danger-border)", color: "var(--danger)" }}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
