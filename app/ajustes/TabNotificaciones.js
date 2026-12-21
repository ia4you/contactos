"use client";

import { useEffect, useState } from "react";
import { Toggle } from "../components/Toggle";

const OPCIONES = [
  { id: "visitas", label: "Notificarme cuando alguien visita mi perfil" },
  { id: "likes", label: "Notificarme cuando recibo un like" },
  { id: "matches", label: "Notificarme cuando hay un match" },
];

export function TabNotificaciones() {
  const [valores, setValores] = useState({ visitas: true, likes: true, matches: true });
  const [emailMensajes, setEmailMensajes] = useState(true);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/ajustes/notificaciones")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.email_mensajes === "boolean") setEmailMensajes(d.email_mensajes);
      })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  async function cambiarEmailMensajes(v) {
    const anterior = emailMensajes;
    setEmailMensajes(v);
    setError("");
    const r = await fetch("/api/ajustes/notificaciones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email_mensajes: v }),
    }).catch(() => null);
    if (!r || !r.ok) {
      setEmailMensajes(anterior);
      setError("No se pudo guardar. Inténtalo de nuevo.");
    }
  }

  return (
    <div style={{ maxWidth: 520 }}>
      <h2 className="heading" style={{ fontSize: 22, color: "var(--text)" }}>
        Notificaciones
      </h2>

      <div style={{ marginTop: 16, borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)", opacity: cargando ? 0.6 : 1 }}>
        <Toggle
          checked={emailMensajes}
          onChange={cambiarEmailMensajes}
          label="Avisarme por email cuando recibo un mensaje"
          descripcion="Como mucho un aviso cada pocas horas por conversación, y solo si no estás en la web. El email no incluye el texto del mensaje."
        />
      </div>
      {error && (
        <p style={{ marginTop: 8, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--danger, #c0392b)" }}>{error}</p>
      )}

      <p style={{ marginTop: 24, fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text-muted)" }}>
        Los avisos por email de visitas, likes y matches se activarán próximamente.
      </p>

      <div style={{ marginTop: 8, borderTop: "1px solid var(--rule)" }}>
        {OPCIONES.map((o) => (
          <div key={o.id} style={{ borderBottom: "1px solid var(--rule)" }}>
            <Toggle
              checked={valores[o.id]}
              onChange={(v) => setValores((prev) => ({ ...prev, [o.id]: v }))}
              label={o.label}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
