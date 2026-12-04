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

// Guirnalda de abeto bajo la cabecera. Es un tramo de 96 px repetido; las
// agujas se definen una vez y se reutilizan. No ocupa sitio ni captura clics.
const punto = (t) => [120 * t, (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 34 + t * t * 10];
const AGUJAS = Array.from({ length: 26 }, (_, j) => {
  const [x, y] = punto(j / 25);
  const largo = 0.8 + (j % 3) * 0.2;
  return [
    [-9, 9, "#2f6b45"],
    [8, 10, "#3d8457"],
    [-3, -8, "#25573a"],
    [7, -6, "#336f4a"],
  ].map(([dx, dy, color], k) => (
    <line key={`${j}-${k}`} x1={x} y1={y} x2={x + dx * largo} y2={y + dy} stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  ));
});
const LUCES = [0.2, 0.4, 0.6, 0.8].map((t, i) => {
  const [x, y] = punto(t);
  return [x, y + (i % 2 ? 4 : -1)];
});

export function Guirnalda() {
  if (!useNavidad()) return null;
  return (
    <div aria-hidden="true" className="guirnalda">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <g id="abeto">{AGUJAS}</g>
        </defs>
      </svg>
      {Array.from({ length: 28 }, (_, n) => (
        <svg key={n} viewBox="0 0 120 52" width="96" height="41.6" style={{ flexShrink: 0, overflow: "visible" }}>
          <use href="#abeto" />
          {LUCES.map(([x, y], i) => (
            <g key={i} className="luz-navidad" style={{ animationDelay: `-${((n + i) % 5) * 0.5}s` }}>
              <circle cx={x} cy={y} r="9" fill="#ffd98a" opacity="0.18" />
              <circle cx={x} cy={y} r="5.5" fill="#ffd98a" opacity="0.35" />
              <circle cx={x} cy={y} r="3" fill="#fff0c4" />
            </g>
          ))}
          {n % 2 === 1 && (
            <g>
              <line x1="0" y1="10" x2="0" y2="28" stroke="#e3b95c" />
              <circle cx="0" cy="36" r="9" fill="#b8323a" />
              <circle cx="-3" cy="33" r="2.4" fill="#fff" opacity="0.6" />
            </g>
          )}
        </svg>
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
