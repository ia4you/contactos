"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MapPin, Clock, Phone, Mail, Globe } from "lucide-react";
import { ISLANDS } from "@/lib/constants";

const ISLAND_LABEL = Object.fromEntries(ISLANDS.map((i) => [i.value, i.label]));

function formatearFecha(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }) +
    " · " +
    d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
  );
}

function FilaInfo({ icono: Icono, label, valor, href }) {
  if (!valor) return null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        marginTop: 14,
      }}
    >
      <Icono
        size={16}
        color="var(--gold)"
        style={{ marginTop: 2, flexShrink: 0 }}
      />
      <div>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 12,
            letterSpacing: "0.04em",
            color: "var(--gold)",
          }}
        >
          {label}
        </p>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "block",
              marginTop: 2,
              fontFamily: "var(--font-body)",
              fontSize: 14,
              color: "var(--gold)",
              textDecoration: "underline",
              wordBreak: "break-all",
            }}
          >
            {valor}
          </a>
        ) : (
          <p
            style={{
              marginTop: 2,
              fontFamily: "var(--font-body)",
              fontSize: 14,
              color: "var(--text-secondary)",
            }}
          >
            {valor}
          </p>
        )}
      </div>
    </div>
  );
}

function TarjetaEvento({ evento, clubId, onApuntado }) {
  const [enviando, setEnviando] = useState(false);
  const esPasado = new Date(evento.fecha_evento).getTime() < Date.now();

  async function apuntarme() {
    if (enviando) return;
    setEnviando(true);
    const res = await fetch(
      `/api/clubs/${clubId}/eventos/${evento.id}/asistir`,
      { method: "POST" },
    );
    setEnviando(false);
    if (res.ok) {
      const data = await res.json();
      onApuntado(evento.id, data);
    }
  }

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-card)",
        marginTop: 20,
        overflow: "hidden",
      }}
    >
      {evento.foto && (
        <div
          style={{ position: "relative", width: "100%", aspectRatio: "16 / 9" }}
        >
          <Image
            sizes="(max-width: 900px) 100vw, 700px"
            src={evento.foto}
            alt=""
            fill
            unoptimized={false}
            style={{ objectFit: "cover" }}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>
      )}
      <div style={{ padding: 20 }}>
        <h3 className="heading" style={{ fontSize: 22, color: "var(--text)" }}>
          {evento.titulo}
        </h3>
        <p
          style={{
            marginTop: 6,
            fontFamily: "var(--font-body)",
            fontSize: 14,
            color: "var(--gold)",
          }}
        >
          {formatearFecha(evento.fecha_evento)}
        </p>
        <p
          style={{
            marginTop: 4,
            fontFamily: "var(--font-body)",
            fontSize: 14,
            color: "var(--text-secondary)",
          }}
        >
          {evento.precio}
          {evento.aforo != null && ` · Aforo: ${evento.aforo}`}
        </p>
        {evento.descripcion && (
          <p
            style={{
              marginTop: 10,
              fontFamily: "var(--font-body)",
              fontSize: 14,
              color: "var(--text-secondary)",
            }}
          >
            {evento.descripcion}
          </p>
        )}
        <p
          style={{
            marginTop: 10,
            fontFamily: "var(--font-body)",
            fontSize: 12,
            color: "var(--text-muted)",
          }}
        >
          {evento.apuntados_count} apuntados
        </p>

        {!esPasado && (
          <button
            type="button"
            onClick={apuntarme}
            disabled={enviando}
            className={evento.mi_apuntado ? "btn-gold" : "btn-outline-gold"}
            style={{ marginTop: 14 }}
          >
            {evento.mi_apuntado ? "Apuntado ✓" : "Apuntarme"}
          </button>
        )}
      </div>
    </div>
  );
}

export function ClubDetalleShell({ slug }) {
  const [club, setClub] = useState(null);
  const [eventos, setEventos] = useState([]);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    fetch(`/api/clubs/${slug}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFoundState(true);
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (!d) return;
        setClub(d.club);
        setEventos(d.eventos || []);
      })
      .catch(() => setNotFoundState(true));
  }, [slug]);

  function onApuntado(eventoId, data) {
    setEventos((prev) =>
      prev.map((e) =>
        e.id === eventoId
          ? {
              ...e,
              mi_apuntado: data.miApuntado,
              apuntados_count: data.apuntadosCount,
            }
          : e,
      ),
    );
  }

  if (notFoundState) notFound();
  if (!club) {
    return (
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: 14,
            color: "var(--text-muted)",
          }}
        >
          Cargando…
        </p>
      </div>
    );
  }

  const conFoto = Boolean(club.foto1);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px 80px" }}>
      <div className={conFoto ? "club-ficha club-ficha--foto" : "club-ficha"}>
        {conFoto && (
          // Foto entera (contain), nunca recortada: el sobrante lo rellena el fondo oscuro.
          <div className="club-ficha-foto">
            <div
              style={{ position: "relative", width: "100%", height: "100%" }}
            >
              <Image
                sizes="(max-width: 600px) 100vw, 720px"
                src={club.foto1}
                alt=""
                fill
                priority
                style={{ objectFit: "contain" }}
                onContextMenu={(e) => e.preventDefault()}
              />
            </div>
          </div>
        )}

        <div className="club-ficha-texto">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <span className="club-ficha-isla">{ISLAND_LABEL[club.isla]}</span>
            {club.destacado && (
              <span
                style={{
                  display: "inline-flex",
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "var(--aura)",
                  color: "#fff",
                  fontFamily: "var(--font-body)",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Destacado
              </span>
            )}
          </div>
          <h1
            className="heading"
            style={{ fontSize: 36, color: "var(--text)" }}
          >
            {club.nombre}
          </h1>

          {club.descripcion && (
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 16,
                lineHeight: 1.7,
                color: "var(--text-secondary)",
                whiteSpace: "pre-wrap",
              }}
            >
              {club.descripcion}
            </p>
          )}

          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 24 }}>
            <p className="kicker" style={{ letterSpacing: "0.04em" }}>
              Información
            </p>
            <FilaInfo icono={MapPin} label="Dirección" valor={club.direccion} />
            <FilaInfo icono={Clock} label="Horario" valor={club.horario} />
            <FilaInfo icono={Phone} label="Teléfono" valor={club.telefono} />
            <FilaInfo icono={Mail} label="Email" valor={club.email} />
            <FilaInfo
              icono={Globe}
              label="Web"
              valor={club.web}
              href={
                club.web &&
                (/^https?:\/\//i.test(club.web)
                  ? club.web
                  : `https://${club.web}`)
              }
            />
          </div>

          {eventos.length > 0 && (
            <div>
              <p className="kicker" style={{ letterSpacing: "0.04em" }}>
                Próximos eventos
              </p>
              {eventos.map((evento) => (
                <TarjetaEvento
                  key={evento.id}
                  evento={evento}
                  clubId={club.id}
                  onApuntado={onApuntado}
                />
              ))}
            </div>
          )}

          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "var(--text-muted)",
              lineHeight: 1.6,
            }}
          >
            Este club es un establecimiento privado de acceso para adultos.
            Contactos.turel.es actúa como directorio informativo y no se
            responsabiliza de las actividades realizadas en el local.
          </p>
        </div>
      </div>
    </div>
  );
}
