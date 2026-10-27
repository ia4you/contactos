"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ISLANDS } from "@/lib/constants";
import { EmptyState } from "../components/EmptyState";
import { useConfirmar } from "../components/Confirmar";

const ISLAND_LABEL = Object.fromEntries(ISLANDS.map((i) => [i.value, i.label]));
const TIPOS = [
  { value: "quedada", label: "Quedada" },
  { value: "fiesta", label: "Fiesta" },
  { value: "club", label: "Club" },
  { value: "otro", label: "Otro" },
];
const VACIO = { id: null, titulo: "", descripcion: "", isla: "gran_canaria", lugar: "", fecha: "", aforo: "", tipo: "quedada", foto: null };

// ISO -> valor de <input type="datetime-local"> en hora local.
function aLocal(iso) {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function formatearFecha(iso) {
  return new Date(iso).toLocaleString("es-ES", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function AdminEventos() {
  const confirmar = useConfirmar();
  const [eventos, setEventos] = useState(null);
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
    fetch(`/api/admin/eventos${qs}`)
      .then((r) => r.json())
      .then((d) => setEventos(d.eventos || []))
      .catch(() => setEventos([]));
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

  function editar(e) {
    setForm({
      id: e.id,
      titulo: e.titulo,
      descripcion: e.descripcion || "",
      isla: e.isla,
      lugar: e.lugar || "",
      fecha: aLocal(e.fecha_evento),
      aforo: e.aforo ?? "",
      tipo: e.tipo,
      foto: e.foto,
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
    if (!form.titulo.trim() || !form.fecha) {
      setError("Título y fecha son obligatorios.");
      return;
    }
    setGuardando(true);
    setError("");
    const body = new FormData();
    body.append("titulo", form.titulo.trim());
    body.append("descripcion", form.descripcion.trim());
    body.append("isla", form.isla);
    body.append("lugar", form.lugar.trim());
    body.append("fechaEvento", new Date(form.fecha).toISOString());
    body.append("aforo", String(form.aforo ?? ""));
    body.append("tipo", form.tipo);
    if (archivo) body.append("file", archivo);
    if (quitarFoto) body.append("quitarFoto", "true");

    const res = await fetch(form.id ? `/api/admin/eventos/${form.id}` : "/api/admin/eventos", {
      method: form.id ? "PATCH" : "POST",
      body,
    });
    const data = await res.json().catch(() => null);
    setGuardando(false);
    if (!res.ok) {
      setError(data?.error || "No se pudo guardar el evento.");
      return;
    }
    limpiar();
    cargar();
  }

  async function eliminar(ev) {
    if (!(await confirmar({ mensaje: `¿Eliminar «${ev.titulo}»?`, detalle: "Dejará de verse en el muro y en Eventos.", accion: "Eliminar" }))) return;
    setEventos((prev) => prev.filter((x) => x.id !== ev.id));
    await fetch(`/api/admin/eventos/${ev.id}`, { method: "DELETE" });
    if (form.id === ev.id) limpiar();
  }

  const campo = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const fotoVisible = previewUrl || (!quitarFoto && form.foto);

  return (
    <div>
      <div style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--r-card)", padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 className="heading" style={{ fontSize: 22, color: "var(--text)" }}>
            {form.id ? "Editar evento" : "Nuevo evento oficial"}
          </h2>
          {form.id && (
            <button type="button" onClick={limpiar} className="btn-outline-gold" style={{ fontSize: 12, padding: "6px 12px" }}>
              Cancelar edición
            </button>
          )}
        </div>

        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          <label>
            <span className="label-field">Título</span>
            <input type="text" maxLength={100} value={form.titulo} onChange={campo("titulo")} className="input-field" />
          </label>
          <label>
            <span className="label-field">Descripción</span>
            <textarea rows={4} value={form.descripcion} onChange={campo("descripcion")} className="input-field" style={{ resize: "vertical" }} />
          </label>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <label style={{ flex: "1 1 200px" }}>
              <span className="label-field">Fecha y hora</span>
              <input type="datetime-local" value={form.fecha} onChange={campo("fecha")} className="input-field" />
            </label>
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
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <label style={{ flex: "2 1 240px" }}>
              <span className="label-field">Lugar (opcional)</span>
              <input type="text" maxLength={150} value={form.lugar} onChange={campo("lugar")} className="input-field" />
            </label>
            <label style={{ flex: "1 1 120px" }}>
              <span className="label-field">Tipo</span>
              <select value={form.tipo} onChange={campo("tipo")} className="input-field">
                {TIPOS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ flex: "1 1 120px" }}>
              <span className="label-field">Aforo (opcional)</span>
              <input type="number" min={1} value={form.aforo} onChange={campo("aforo")} className="input-field" />
            </label>
          </div>

          <label>
            <span className="label-field">Imagen</span>
            <input ref={inputFileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={seleccionarArchivo} />
          </label>
          {fotoVisible && (
            <div>
              <div style={{ position: "relative", width: 240, aspectRatio: "16 / 9", overflow: "hidden", border: "1px solid var(--line)", borderRadius: "var(--r-foto)" }}>
                <Image sizes="240px" src={previewUrl || `/uploads/eventos/${form.foto}`} alt="" fill unoptimized style={{ objectFit: "cover" }} />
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
              {guardando ? "Guardando…" : form.id ? "Guardar cambios" : "Crear evento"}
            </button>
          </div>
          {!form.id && (
            <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--text-muted)" }}>
              Se publica como «ContactosLiberales» (cuenta oficial) y aparece en el muro y en Eventos.
            </p>
          )}
        </div>
      </div>

      <div style={{ marginTop: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
          <h2 className="heading" style={{ fontSize: 22, color: "var(--text)" }}>
            Eventos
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

        {eventos === null ? (
          <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text-muted)" }}>Cargando…</p>
        ) : eventos.length === 0 ? (
          <EmptyState texto="No hay eventos" />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {eventos.map((ev) => (
              <div
                key={ev.id}
                style={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: "var(--r-foto)", padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <p style={{ fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text)" }}>{ev.titulo}</p>
                    {ev.oficial && <span className="badge-gold" style={{ fontSize: 12 }}>Oficial</span>}
                  </div>
                  <p style={{ marginTop: 4, fontFamily: "var(--font-body)", fontSize: 12, color: "var(--text-muted)" }}>
                    {formatearFecha(ev.fecha_evento)} · {ISLAND_LABEL[ev.isla]}
                    {ev.lugar ? ` · ${ev.lugar}` : ""} · {ev.organizador_nick}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button type="button" onClick={() => editar(ev)} className="btn-outline-gold" style={{ fontSize: 12, padding: "8px 14px" }}>
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => eliminar(ev)}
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
