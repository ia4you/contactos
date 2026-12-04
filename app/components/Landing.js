import Link from "next/link";
import { ISLANDS_SEO } from "../canarias/islasData";
import { RegistroCTA } from "./RegistroCTA";
import { Nieve, SaludoNavidad } from "./Navidad";

// Server Component: el contenido de la landing va siempre en el HTML (SEO);
// la puerta de edad se superpone encima desde app/page.js.
// Las tarjetas del hero son una composición demo (avatares existentes, sin datos reales).
export function Landing() {
  return (
    <main>
      <SaludoNavidad />
      <Nieve />
      {/* Hero */}
      <section className="hero">
        <div className="contenedor hero__grid">
          <div>
            <p className="hero__kicker rise-in">
              <span className="punto-aura" aria-hidden="true" />
              Comunidad liberal de Canarias · solo +18
            </p>
            <h1 className="hero__titulo rise-in">
              Conócelos antes de que <em className="texto-aura">te vean.</em>
            </h1>
            <p className="hero__subtitulo">
              Parejas, chicas y chicos del ambiente en las 8 islas. Tú decides
              qué fotos son públicas y cuáles solo ven quienes tú elijas.
            </p>
            <div className="hero__botones">
              <RegistroCTA location="landing_hero" className="btn-aura">
                Crear mi perfil gratis
              </RegistroCTA>
              <Link href="/login" className="btn-outline-light">
                Ya soy miembro
              </Link>
            </div>
          </div>

          <div className="hero__tarjetas" aria-hidden="true">
            <div className="hero-tarjeta hero-tarjeta--alta">
              <img src="/images/demos/demo-losluna.png" alt="" draggable={false} />
              <div className="hero-tarjeta__marcas">
                <span className="pastilla-oscura">
                  <span className="punto-online" /> Online
                </span>
                <span className="pastilla-oscura">Verificados</span>
              </div>
              <div className="hero-tarjeta__pie">
                <div className="hero-tarjeta__nick">LunaySol</div>
                <div className="hero-tarjeta__meta">Pareja · Gran Canaria</div>
                <div className="hero-tarjeta__privadas">Fotos privadas · pide acceso</div>
              </div>
            </div>
            <div className="hero-tarjeta">
              <img src="/images/demos/demo-marco.png" alt="" draggable={false} />
              <div className="hero-tarjeta__pie">
                <div className="hero-tarjeta__nick hero-tarjeta__nick--s">Teide_34</div>
                <div className="hero-tarjeta__meta">Chico · Tenerife</div>
              </div>
            </div>
            <div className="hero-tarjeta hero-tarjeta--mutuo">
              <span className="hero-tarjeta__corazon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg>
              </span>
              <div>
                <div className="hero-tarjeta__nick hero-tarjeta__nick--s">Es mutuo.</div>
                <div className="hero-tarjeta__meta">Si os gustáis, se abre el chat.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Garantías (solo lo que la web hace hoy) */}
      <section className="garantias" aria-label="Garantías">
        <ul className="contenedor garantias__lista">
          <li>Foto de perfil obligatoria y email verificado</li>
          <li>Fotos públicas y privadas: tú eliges</li>
          <li>Bloquea y reporta a quien quieras</li>
          <li>Las 8 islas, gratis</li>
        </ul>
      </section>

      {/* Cómo funciona */}
      <section className="seccion">
        <div className="contenedor">
          <h2 className="seccion__titulo">
            Tú decides cuándo dejas de ser <em>un misterio.</em>
          </h2>
          <ol className="pilares">
            <Pilar numeral="1" titulo="Crea tu perfil" como="li">
              Pareja, chica o chico. Una foto de perfil, tu isla y lo que buscas.
            </Pilar>
            <Pilar numeral="2" titulo="Descubre con calma" como="li">
              Filtra por isla, edad y gustos. Ves la afinidad, y las fotos
              privadas solo las ve quien tú autorices.
            </Pilar>
            <Pilar numeral="3" titulo="Conecta" como="li" destacado>
              Escribe, comparte historias y quedad cuando os apetezca. Tú
              mandas: puedes bloquear en cualquier momento.
            </Pilar>
          </ol>
        </div>
      </section>

      {/* Elige tu isla (enlazado interno hacia /canarias/[isla]) */}
      <section className="seccion seccion--islas">
        <div className="contenedor islas">
          <div>
            <h2 className="seccion__titulo">Elige tu isla</h2>
            <p className="islas__texto">Perfiles, eventos y clubs cerca de ti.</p>
            <Link href="/blog" className="enlace" style={{ fontSize: 16 }}>
              Lee nuestro blog sobre el ambiente liberal en Canarias →
            </Link>
          </div>

          <ul className="islas__lista">
            {ISLANDS_SEO.map((isla) => (
              <li key={isla.slug}>
                <Link href={`/canarias/${isla.slug}`} className="isla-enlace">
                  {isla.label}
                  <span className="sr-only">: ver perfiles en {isla.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA final + descarga de la app (solo landing sin sesión: esta
          página nunca se renderiza si hay sesión activa, ver app/page.js) */}
      <section className="contenedor cta-final-wrap">
        <div className="cta-final">
          <h2 className="cta-final__titulo">
            Tu próxima conexión empieza <em>aquí.</em>
          </h2>
          <div className="cta-final__botones">
            <RegistroCTA location="landing_cta_final" className="cta-final__principal">
              Crear mi perfil
            </RegistroCTA>
            <Link href="/downloads/contactos.apk" className="cta-final__enlace">
              Descargar app para Android
            </Link>
          </div>
        </div>
        <p className="meta cta-final__nota">
          ¿Prefieres la versión móvil? Instala nuestra app directamente en tu
          Android. Activa &quot;Fuentes desconocidas&quot; en ajustes si es necesario.
        </p>
      </section>
    </main>
  );
}

function Pilar({ numeral, titulo, como: Etiqueta = "div", destacado, children }) {
  return (
    <Etiqueta className={`pilar${destacado ? " pilar--aura" : ""}`}>
      <span className="pilar__numeral" aria-hidden="true">
        {numeral}
      </span>
      <h3 className="pilar__titulo">{titulo}</h3>
      <p className="pilar__texto">{children}</p>
    </Etiqueta>
  );
}
