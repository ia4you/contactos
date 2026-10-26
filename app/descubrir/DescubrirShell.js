"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { ISLANDS, PROFILE_TYPES, avatarSrc } from "@/lib/constants";
import { mostrarPuntoOnline } from "@/lib/online";
import { EmptyState } from "../components/EmptyState";

const ISLAND_LABEL = Object.fromEntries(ISLANDS.map((i) => [i.value, i.label]));
const PROFILE_TYPE_LABEL = Object.fromEntries(PROFILE_TYPES.map((p) => [p.value, p.label]));

export function DescubrirShell() {
  const [perfiles, setPerfiles] = useState(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    fetch("/api/descubrir")
      .then((r) => r.json())
      .then((d) => setPerfiles(d.perfiles || []))
      .catch(() => setPerfiles([]));
  }, []);

  const actual = perfiles?.[0];
  const siguiente = () => setPerfiles((p) => p.slice(1));

  async function meGusta() {
    if (enviando) return;
    setEnviando(true);
    setError("");
    const res = await fetch("/api/likes/perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to_id: actual.id }),
    });
    setEnviando(false);
    if (!res.ok) {
      setError("No se pudo enviar el me gusta.");
      return;
    }
    siguiente();
  }

  return (
    <main className="descubrir">
      <h1 className="descubrir__titulo">Descubrir</h1>

      {perfiles === null ? (
        <p className="descubrir__cargando">Cargando…</p>
      ) : !actual ? (
        <EmptyState texto="Vuelve más tarde para ver más perfiles" />
      ) : (
        <>
          <Link href={`/perfil/${actual.nick}`} className="descubrir__tarjeta" key={actual.id}>
            <Image
              sizes="(max-width: 520px) 100vw, 480px"
              src={avatarSrc(actual.id, actual.filename, actual.profile_type)}
              alt=""
              fill
              priority
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              style={{ objectFit: "cover" }}
            />
            {actual.gustos.length > 0 && (
              <div className="descubrir__chips">
                {actual.gustos.map((g, i) => (
                  <span key={g} className={`descubrir__chip${i === 1 ? " descubrir__chip--aura" : ""}`}>
                    #{g.toLowerCase()}
                  </span>
                ))}
              </div>
            )}
            <div className="descubrir__pie">
              <div className="descubrir__nombre">
                {mostrarPuntoOnline(actual) && <span className="descubrir__online" aria-label="En línea" />}
                <h2>{actual.nick}</h2>
                {actual.verified && <span className="descubrir__verificado">Verificado</span>}
              </div>
              <p>{[PROFILE_TYPE_LABEL[actual.profile_type], ISLAND_LABEL[actual.island]].filter(Boolean).join(" · ")}</p>
            </div>
          </Link>

          {error && <p role="alert" className="descubrir__error">{error}</p>}

          <div className="descubrir__acciones">
            <button type="button" className="descubrir__btn" aria-label="Pasar" onClick={siguiente}>
              <X size={24} strokeWidth={2.4} aria-hidden="true" />
            </button>
            <button type="button" className="descubrir__btn descubrir__btn--like" aria-label="Me gusta" onClick={meGusta} disabled={enviando}>
              <Heart size={24} fill="currentColor" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </main>
  );
}
