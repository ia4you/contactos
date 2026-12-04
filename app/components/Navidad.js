"use client";

import { useEffect, useState } from "react";
import { esNavidad } from "@/lib/navidad";

// Decoración navideña. Se decide tras montar (en el cliente), así que no la
// congela ninguna página prerenderizada. Para verla fuera de fechas:
// ?navidad=1 (se recuerda en la pestaña); ?navidad=0 la apaga.
function useNavidad() {
  const [activa, setActiva] = useState(false);
  useEffect(() => {
    let forzada = new URLSearchParams(window.location.search).get("navidad");
    try {
      if (forzada !== null) sessionStorage.setItem("mir_navidad", forzada);
      else forzada = sessionStorage.getItem("mir_navidad");
    } catch {}
    setActiva(forzada === "1" || (forzada !== "0" && esNavidad()));
  }, []);
  return activa;
}

// Gorro sobre la "T" del logo. Medidas en %: escala con el tamaño del logo.
export function Gorro() {
  if (!useNavidad()) return null;
  return (
    <svg
      viewBox="0 0 40 32"
      aria-hidden="true"
      className="gorro-navidad"
    >
      <path d="M7 25C9 11 18 3 27 5c6 1 9 7 9 13l-5-5c-1 5 1 9 2 12Z" fill="#c0392b" />
      <rect x="3" y="22" width="34" height="8" rx="4" fill="#fff" stroke="#c9c5bb" />
      <circle cx="35.5" cy="18" r="4" fill="#fff" stroke="#c9c5bb" />
    </svg>
  );
}

const COLORES = ["#e0554a", "#e3b95c", "#4caf7d", "#5b9bd5"];

// Guirnalda bajo la cabecera. No ocupa sitio (absoluta).
export function Guirnalda() {
  if (!useNavidad()) return null;
  return (
    <div aria-hidden="true" className="guirnalda">
      {Array.from({ length: 60 }, (_, i) => (
        <span
          key={i}
          className="luz-navidad"
          style={{ background: COLORES[i % COLORES.length], animationDelay: `${(i % 4) * 0.4}s` }}
        />
      ))}
    </div>
  );
}

// Posiciones fijas (sin Math.random) para que cada copo tenga ritmo propio.
const COPOS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  tam: 3 + (i % 4),
  duracion: 9 + (i % 7) * 1.6,
  retraso: -((i * 13) % 17),
}));

export function Nieve() {
  if (!useNavidad()) return null;
  return (
    <div aria-hidden="true" className="nieve">
      {COPOS.map((c, i) => (
        <span
          key={i}
          className="copo"
          style={{ left: c.left, width: c.tam, height: c.tam, animationDuration: `${c.duracion}s`, animationDelay: `${c.retraso}s` }}
        />
      ))}
    </div>
  );
}

export function SaludoNavidad() {
  if (!useNavidad()) return null;
  return <p className="saludo-navidad">🎄 Felices fiestas. Que estas noches te traigan buena compañía.</p>;
}
