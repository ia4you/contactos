"use client";

import { useEffect, useRef, useState } from "react";
import { RELATO_MAX, relatoImagenSrc } from "@/lib/relatos";
import { SelectorArchivo } from "./SelectorArchivo";

// Editor en línea de un relato propio: texto completo + imagen (cambiar/quitar).
export function EditarRelato({ id, onGuardado, onCancelar }) {
  const [texto, setTexto] = useState(null); // null = cargando
  const [imagen, setImagen] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [quitar, setQuitar] = useState(false);
  const [certificado, setCertificado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    fetch(`/api/relatos/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.relato) return setError(d.error || "No se pudo cargar el relato.");
        setTexto(d.relato.contenido);
        setImagen(d.relato.imagen);
      })
      .catch(() => setError("No se pudo cargar el relato."));
  }, [id]);

  async function guardar() {
    setError("");
    if (archivo && !certificado) {
      setError("Debes certificar que todas las personas de la foto son mayores de edad y han consentido.");
      return;
    }
    setGuardando(true);
    const fd = new FormData();
    fd.append("contenido", texto);
    if (archivo) {
      fd.append("file", archivo);
      fd.append("certifico", "true");
    } else if (quitar) {
      fd.append("quitarImagen", "true");
    }
    const res = await fetch(`/api/relatos/${id}`, { method: "PATCH", body: fd });
    const data = await res.json().catch(() => null);
    setGuardando(false);
    if (!res.ok) return setError(data?.error || "No se pudo guardar.");
    onGuardado(data.relato);
  }

  if (texto === null && !error) return <p className="meta" style={{ marginTop: 14 }}>Cargando…</p>;

  return (
    <div style={{ marginTop: 14 }}>
      <label htmlFor={`editar-relato-${id}`} className="sr-only">Texto del relato</label>
      <textarea
        id={`editar-relato-${id}`}
        rows={10}
        maxLength={RELATO_MAX}
        value={texto ?? ""}
        onChange={(e) => setTexto(e.target.value)}
        className="input-field"
      />
      <p className="meta" style={{ marginTop: 6, textAlign: "right" }}>{(texto ?? "").length} / {RELATO_MAX}</p>

      {imagen && !quitar && !archivo && (
        <div style={{ marginTop: 8 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={relatoImagenSrc(imagen)} alt="" style={{ maxWidth: 160, borderRadius: 12 }} />
          <button type="button" className="btn-outline-gold" style={{ marginLeft: 12 }} onClick={() => setQuitar(true)}>
            Quitar imagen
          </button>
        </div>
      )}
      {quitar && <p className="meta">La imagen se quitará al guardar.</p>}

      <div style={{ marginTop: 10 }}>
        <SelectorArchivo
          inputRef={inputRef}
          archivo={archivo}
          texto={imagen && !quitar ? "Cambiar foto" : "Subir foto"}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            setArchivo(e.target.files?.[0] ?? null);
            setCertificado(false);
          }}
        />
      </div>
      {archivo && (
        <label style={{ display: "flex", gap: 8, marginTop: 10, fontSize: 14, color: "var(--text-secondary)" }}>
          <input type="checkbox" checked={certificado} onChange={(e) => setCertificado(e.target.checked)} className="checkbox-gold" style={{ marginTop: 2, flexShrink: 0 }} />
          Certifico que todas las personas que aparecen en esta foto son mayores de 18 años y han dado su consentimiento para su publicación.
        </label>
      )}

      {error && <p role="alert" style={{ marginTop: 10, fontSize: 14, color: "var(--danger)" }}>{error}</p>}

      <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
        <button type="button" onClick={guardar} disabled={guardando || texto === null} className="btn-gold">
          {guardando ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" onClick={onCancelar} disabled={guardando} className="btn-outline-gold">Cancelar</button>
      </div>
    </div>
  );
}
