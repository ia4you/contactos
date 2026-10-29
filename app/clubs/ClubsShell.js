"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Martini } from "lucide-react";
import { ISLANDS } from "@/lib/constants";

const ISLAND_LABEL = Object.fromEntries(ISLANDS.map((i) => [i.value, i.label]));

// Los clubs ahora los da de alta el admin en cualquier isla: el filtro ofrece las 8.
const FILTROS_ISLA = [{ value: "todas", label: "Todas" }, ...ISLANDS];

const PILDORA_DESTACADO = {
  display: "inline-block",
  fontFamily: "var(--font-body)",
  background: "var(--aura)",
  color: "#fff",
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: "0.04em",
  padding: "6px 14px",
  borderRadius: 999,
};

// Con foto: caja de 260 px a todo el ancho (cover; las fotos de club ya vienen
// bien encuadradas, a diferencia de los flyers de eventos). Sin foto: solo texto.
function TarjetaClub({ club }) {
  return (
    <Link
      href={`/clubs/${club.slug}`}
      className={club.destacado ? "destacada" : undefined}
      style={{
        display: "flex",
        flexDirection: "column",
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-card)",
        overflow: "hidden",
        textDecoration: "none",
      }}
    >
      {club.foto1 && (
        <div style={{ position: "relative", height: 260, flexShrink: 0, background: "var(--surface-2, var(--surface))" }}>
          <Image sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" src={club.foto1} alt="" fill style={{ objectFit: "cover" }} />
          {club.destacado && <span style={{ ...PILDORA_DESTACADO, position: "absolute", top: 16, left: 16 }}>Destacado</span>}
        </div>
      )}
      <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
        {!club.foto1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Martini size={22} color="var(--text-secondary)" />
            {club.destacado && <span style={PILDORA_DESTACADO}>Destacado</span>}
          </div>
        )}
        <span style={{ fontFamily: "var(--font-body)", fontSize: 13, color: "var(--text-muted)" }}>{ISLAND_LABEL[club.isla]}</span>
        <h3 className="heading" style={{ fontSize: 24, color: "var(--text)" }}>
          {club.nombre}
        </h3>
        {club.descripcion && (
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 14,
              lineHeight: 1.5,
              color: "var(--text-secondary)",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {club.descripcion}
          </p>
        )}
        {club.horario && !club.foto1 && (
          <p style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--text-muted)" }}>{club.horario}</p>
        )}
        <span
          style={{
            marginTop: "auto",
            paddingTop: 6,
            alignSelf: "flex-start",
            fontFamily: "var(--font-body)",
            fontSize: 14,
            fontWeight: 600,
            background: "var(--aura)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Ver más información →
        </span>
      </div>
    </Link>
  );
}

export function ClubsShell({ clubs }) {
  const [islaFiltro, setIslaFiltro] = useState("todas");

  const destacado = clubs.find((c) => c.destacado);
  const normales = clubs.filter((c) => !c.destacado);

  const normalesFiltrados =
    islaFiltro === "todas" ? normales : normales.filter((c) => c.isla === islaFiltro);
  const destacadoVisible = destacado && (islaFiltro === "todas" || destacado.isla === islaFiltro);

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 80px" }}>
      <p className="kicker">Clubs liberales en Canarias</p>
      <h1 className="heading" style={{ fontSize: 30, color: "var(--text)", marginTop: 6 }}>
        Espacios discretos y seguros en las 8 islas
      </h1>

      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 10 }}>
        {FILTROS_ISLA.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setIslaFiltro(f.value)}
            aria-pressed={islaFiltro === f.value}
            className={`fetiche-chip ${islaFiltro === f.value ? "active" : ""}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="clubs-grid" style={{ marginTop: 32 }}>
        {destacadoVisible && <TarjetaClub club={destacado} />}
        {normalesFiltrados.map((club) => (
          <TarjetaClub key={club.id} club={club} />
        ))}
      </div>

      {!destacadoVisible && normalesFiltrados.length === 0 && (
        <p style={{ marginTop: 40, textAlign: "center", fontFamily: "var(--font-body)", fontSize: 14, color: "var(--text-muted)" }}>
          No hay clubs en esta isla todavía.
        </p>
      )}
    </div>
  );
}
