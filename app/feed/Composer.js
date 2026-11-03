"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AVATAR_PLACEHOLDER } from "@/lib/constants";
import { SelectorArchivo } from "../components/SelectorArchivo";
import { RELATO_MAX, validarRelato } from "@/lib/relatos";

export function Composer({ usuario, avatarUrl, onPublicado, autoAbrir }) {
  const [expandido, setExpandido] = useState(autoAbrir === "texto" || autoAbrir === "foto");
  const [texto, setTexto] = useState("");
  const [modoRelato, setModoRelato] = useState(false);
  const [archivo, setArchivo] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [certificado, setCertificado] = useState(false);
  const [publicando, setPublicando] = useState(false);
  const [error, setError] = useState("");
  const inputFileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Deep link desde el menú "+" del navbar ("/feed?compose=foto"): el
  // textarea ya se abre vía el estado inicial de `expandido`, aquí solo
  // falta disparar el selector de archivo.
  useEffect(() => {
    if (autoAbrir === "foto") inputFileRef.current?.click();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const imagenAvatar = avatarUrl || AVATAR_PLACEHOLDER[usuario.profile_type] || AVATAR_PLACEHOLDER.chica;

  function seleccionarArchivo(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    setArchivo(f);
    setPreviewUrl(URL.createObjectURL(f));
    setCertificado(false);
    setExpandido(true);
  }

  function quitarArchivo() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setArchivo(null);
    setPreviewUrl(null);
    setCertificado(false);
    if (inputFileRef.current) inputFileRef.current.value = "";
  }

  function cancelar() {
    quitarArchivo();
    setTexto("");
    setModoRelato(false);
    setError("");
    setExpandido(false);
  }

  async function publicar() {
    setError("");

    if (modoRelato) {
      const errRelato = validarRelato(texto);
      if (errRelato) {
        setError(errRelato);
        return;
      }
    } else if (!archivo && (!texto.trim() || texto.trim().length > 500)) {
      setError("El texto debe tener entre 1 y 500 caracteres.");
      return;
    }
    if (archivo && !certificado) {
      setError("Debes certificar que todas las personas de la foto son mayores de edad y han consentido.");
      return;
    }

    setPublicando(true);
    const formData = new FormData();
    formData.append("tipo", modoRelato ? "relato" : archivo ? "foto" : "texto");
    formData.append("contenido", texto.trim());
    if (archivo) {
      formData.append("file", archivo);
      formData.append("certifico", "true");
    }

    const res = await fetch("/api/feed/publicaciones", { method: "POST", body: formData });
    const data = await res.json().catch(() => null);
    setPublicando(false);

    if (!res.ok) {
      setError(data?.error || "No se pudo publicar.");
      return;
    }

    onPublicado({
      ...data.publicacion,
      user_id: usuario.id,
      nick: usuario.nick,
      profile_type: usuario.profile_type,
      island: usuario.island,
      avatar_filename: avatarUrl ? avatarUrl.split("/").pop() : null,
      likes_count: 0,
      comentarios_count: 0,
      me_gusta: false,
      esAnuncio: false,
    });

    cancelar();
  }

  return (
    <div className={`composer${expandido ? " composer--abierto" : ""}`}>
      <div style={{ display: "flex", gap: 12, alignItems: expandido ? "flex-start" : "center" }}>
        <div style={{ position: "relative", width: 36, height: 36, borderRadius: "50%", overflow: "hidden", flexShrink: 0 }}>
          <Image sizes="36px" src={imagenAvatar} alt="" fill unoptimized={false} style={{ objectFit: "cover" }} />
        </div>

        <div style={{ flex: 1 }}>
          {expandido ? (
            <textarea
              rows={modoRelato ? 10 : 4}
              maxLength={modoRelato ? RELATO_MAX : 500}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={modoRelato ? "¿Qué te apetece contar?" : "¿Qué quieres compartir?"}
              className="input-field"
              autoFocus
            />
          ) : (
            <button
              type="button"
              onClick={() => setExpandido(true)}
              className="composer__campo"
            >
              ¿Qué quieres compartir?
            </button>
          )}

          {previewUrl && (
            <div style={{ marginTop: 14, position: "relative" }}>
              <div style={{ position: "relative", width: "100%", maxHeight: 320, aspectRatio: "16 / 10", overflow: "hidden", borderRadius: 20, border: "1px solid var(--line)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <button
                type="button"
                onClick={quitarArchivo}
                className="btn-outline-gold"
                style={{ marginTop: 8, fontSize: 12, padding: "6px 14px" }}
              >
                Quitar foto
              </button>

              <label
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 12,
                  fontFamily: "var(--font-body)",
                  fontSize: 14,
                  color: "var(--text-secondary)",
                }}
              >
                <input
                  type="checkbox"
                  checked={certificado}
                  onChange={(e) => setCertificado(e.target.checked)}
                  className="checkbox-gold"
                  style={{ marginTop: 2, flexShrink: 0 }}
                />
                Certifico que todas las personas que aparecen en esta foto son
                mayores de 18 años y han dado su consentimiento para su
                publicación.
              </label>
            </div>
          )}

          {modoRelato && expandido && (
            <p className="meta" style={{ marginTop: 6, textAlign: "right" }}>
              {texto.length} / {RELATO_MAX}
            </p>
          )}

          {error && (
            <p style={{ marginTop: 10, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--danger)" }}>{error}</p>
          )}

          {expandido && (
            <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <SelectorArchivo
                  inputRef={inputFileRef}
                  archivo={archivo}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={seleccionarArchivo}
                />
                <button
                  type="button"
                  onClick={() => setModoRelato((v) => !v)}
                  aria-pressed={modoRelato}
                  className={modoRelato ? "btn-gold" : "btn-outline-gold"}
                >
                  Relato
                </button>
                <button type="button" onClick={cancelar} disabled={publicando} className="btn-outline-gold">
                  Cancelar
                </button>
              </div>
              <button
                type="button"
                onClick={publicar}
                disabled={publicando}
                className="btn-gold"
                style={{ opacity: publicando ? 0.6 : 1 }}
              >
                {publicando ? "Publicando…" : "Publicar"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
