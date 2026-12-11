/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Bodoni_Moda, Manrope } from "next/font/google";
import { ISLANDS_SEO } from "../canarias/islasData";
import { RegistroCTA } from "./RegistroCTA";
import { Nieve, SaludoNavidad } from "./Navidad";
import "./portada.css";

const titulares = Bodoni_Moda({ subsets: ["latin"], variable: "--font-portada-titular", display: "swap" });
const texto = Manrope({ subsets: ["latin"], variable: "--font-portada-texto", display: "swap" });

// Perfiles de demostración (fotos de public/images/demos, sin datos reales).
const PERFILES = [
  { foto: "losluna", nick: "LunaySol", meta: "Pareja, Gran Canaria", online: true },
  { foto: "nayra", nick: "Nayra", meta: "Chica, Tenerife", online: true },
  { foto: "marco", nick: "Teide_34", meta: "Chico, Tenerife" },
  { foto: "luna", nick: "Luna", meta: "Chica, Lanzarote", privada: true },
];

const demo = (nombre) => `/images/demos/demo-${nombre}.png`;

// Server Component: el contenido de la landing va siempre en el HTML (SEO);
// la puerta de edad se superpone encima desde app/page.js.
export function Landing() {
  return (
    <main className={`portada ${titulares.variable} ${texto.variable}`}>
      <SaludoNavidad />
      <Nieve />

      <section className="pt-hero">
        <img className="pt-hero__foto" src={demo("islasparejas")} alt="" draggable={false} />
        <div className="contenedor pt-hero__contenido">
          <h1 className="pt-hero__titulo">Conoce a quien busca lo mismo que tú</h1>
          <p className="pt-hero__texto">
            Parejas, chicas y chicos del ambiente liberal en Canarias. Mira,
            gusta, escribe y queda.
          </p>
          <RegistroCTA location="landing_hero" className="pt-boton">
            Crear mi perfil gratis
          </RegistroCTA>
          <p className="pt-hero__nota">
            Solo mayores de 18 años. <Link href="/login">Ya soy miembro</Link>
          </p>
        </div>
      </section>

      <section className="contenedor pt-bloque">
        <h2 className="pt-titulo">Quién te vas a encontrar</h2>
        <p className="pt-suave">Perfiles de ejemplo.</p>
        <ul className="pt-perfiles">
          {PERFILES.map((p) => (
            <li key={p.nick} className={`pt-perfil${p.privada ? " pt-perfil--privado" : ""}`}>
              <img src={demo(p.foto)} alt="" draggable={false} />
              {p.privada && (
                <div className="pt-perfil__candado">
                  <span>Foto privada</span>
                  <RegistroCTA location="landing_perfiles" className="pt-perfil__acceso">
                    Pedir acceso
                  </RegistroCTA>
                </div>
              )}
              <div className="pt-perfil__pie">
                <h3>
                  {p.nick}
                  {p.online && <span className="pt-online" role="img" aria-label="En línea" />}
                </h3>
                <p>{p.meta}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="contenedor pt-bloque pt-mutuo">
        <div>
          <div className="pt-caras" aria-hidden="true">
            <img src={demo("losluna")} alt="" />
            <img src={demo("marco")} alt="" />
          </div>
          <h2 className="pt-titulo">Si os gustáis, se abre el chat</h2>
          <p className="pt-suave">Y podéis bloquear en cualquier momento.</p>
        </div>
        <div className="pt-chat" role="group" aria-label="Conversación de ejemplo">
          <p>Hola, nos ha gustado vuestro perfil</p>
          <p className="pt-chat__yo">Y a nosotros el tuyo. ¿Tomamos algo el sábado?</p>
          <p>Perfecto. ¿Me dais acceso a las fotos?</p>
        </div>
      </section>

      <section className="contenedor pt-bloque">
        <div className="pt-reglas">
          <div>
            <h3>Tus fotos, tus reglas</h3>
            <p>Eliges cuáles son públicas y quién ve las privadas.</p>
          </div>
          <div>
            <h3>Foto y correo verificado</h3>
            <p>La foto de perfil es obligatoria.</p>
          </div>
          <div>
            <h3>Bloquea cuando quieras</h3>
            <p>Puedes bloquear y denunciar a cualquier persona.</p>
          </div>
        </div>
      </section>

      <section className="pt-final">
        <h2 className="pt-titulo">Tu próxima cita empieza aquí</h2>
        <RegistroCTA location="landing_cta_final" className="pt-boton">
          Crear mi perfil gratis
        </RegistroCTA>
        <p className="pt-final__app">
          <Link href="/downloads/contactos.apk">Descargar app para Android</Link>
        </p>
        <p className="pt-suave pt-final__nota">
          Instala la app directamente en tu Android. Activa &quot;Fuentes
          desconocidas&quot; en ajustes si es necesario.
        </p>
      </section>

      {/* Enlazado interno hacia /canarias/[isla] y el blog (SEO) */}
      <nav className="contenedor pt-enlaces" aria-label="Contactos por isla y blog">
        {ISLANDS_SEO.map((isla) => (
          <Link key={isla.slug} href={`/canarias/${isla.slug}`}>
            {isla.label}
          </Link>
        ))}
        <Link href="/blog">Blog</Link>
      </nav>
    </main>
  );
}
