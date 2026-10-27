"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, X } from "lucide-react";
import { ISLANDS, avatarSrc } from "@/lib/constants";

const ISLAND_LABEL = Object.fromEntries(ISLANDS.map((i) => [i.value, i.label]));
const MINIMO = 3;
// Se abre una vez por inicio de sesión: LoginForm borra la marca.
const CLAVE = "carrusel_afines_visto";

function yaVisto() {
  try {
    return sessionStorage.getItem(CLAVE) === "1";
  } catch {
    return true;
  }
}

export function CarruselAfines() {
  const [perfiles, setPerfiles] = useState([]);
  const [pausa, setPausa] = useState(false);

  useEffect(() => {
    if (yaVisto()) return;
    fetch("/api/carrusel")
      .then((r) => (r.ok ? r.json() : { perfiles: [] }))
      .then((d) => {
        if (d.perfiles?.length >= MINIMO) {
          setPerfiles(d.perfiles);
          try {
            sessionStorage.setItem(CLAVE, "1");
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  if (perfiles.length < MINIMO) return null;

  const quitar = (id) => setPerfiles((p) => p.filter((x) => x.id !== id));

  function descartar(id) {
    quitar(id);
    fetch("/api/carrusel/descartar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  }

  async function meGusta(id) {
    const res = await fetch("/api/likes/perfil", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to_id: id }),
    }).catch(() => null);
    if (res?.ok) quitar(id);
  }

  // Duplicado para que el bucle no tenga salto.
  const tira = [...perfiles, ...perfiles];

  return (
    <section className="carrusel-afines" aria-label="Gente afín a ti">
      <div className="carrusel-afines__cab">
        <h2>Gente afín a ti</h2>
        <button type="button" className="carrusel-afines__cerrar" aria-label="Cerrar por ahora" onClick={() => setPerfiles([])}>
          <X size={14} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
      <div
        className="carrusel-afines__ventana"
        onPointerEnter={() => setPausa(true)}
        onPointerLeave={() => setPausa(false)}
        onTouchStart={() => setPausa(true)}
        onTouchEnd={() => setTimeout(() => setPausa(false), 3000)}
      >
        <div
          className="carrusel-afines__tira"
          style={{ animationDuration: `${perfiles.length * 4}s`, animationPlayState: pausa ? "paused" : "running" }}
        >
          {tira.map((p, i) => (
            <article key={`${p.id}-${i}`} className="carrusel-afines__tarjeta" aria-hidden={i >= perfiles.length ? "true" : undefined}>
              <button type="button" className="carrusel-afines__x" aria-label={`No mostrar a ${p.nick} de nuevo`} tabIndex={i >= perfiles.length ? -1 : 0} onClick={() => descartar(p.id)}>
                <X size={11} strokeWidth={2.6} aria-hidden="true" />
              </button>
              <Link href={`/perfil/${p.nick}`} className="carrusel-afines__foto" tabIndex={i >= perfiles.length ? -1 : 0}>
                <Image
                  sizes="150px"
                  src={avatarSrc(p.id, p.filename, p.profile_type)}
                  alt=""
                  fill
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ objectFit: "cover" }}
                />
                {p.afinidad > 0 && <span className="carrusel-afines__afinidad">{p.afinidad}%</span>}
                <span className="carrusel-afines__nombre">{p.nick}</span>
              </Link>
              <div className="carrusel-afines__pie">
                <span>{[p.edad, ISLAND_LABEL[p.island]].filter(Boolean).join(" · ")}</span>
                <button type="button" className="carrusel-afines__like" aria-label={`Me gusta a ${p.nick}`} tabIndex={i >= perfiles.length ? -1 : 0} onClick={() => meGusta(p.id)}>
                  <Heart size={14} fill="currentColor" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
