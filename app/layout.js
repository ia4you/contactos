import { Instrument_Serif, Instrument_Sans } from "next/font/google";
import "./globals.css";
import "./theme.css";
import { Providers } from "./providers";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { CookieConsent } from "./components/CookieConsent";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL("https://contactos.turel.es"),
  title: {
    default: "Contactos Liberales en Canarias | Club Liberal Canarias",
    template: "%s | Contactos Liberales Canarias",
  },
  description:
    "La comunidad liberal de Canarias. Contactos discretos para parejas, chicas y chicos del ambiente liberal en las 8 islas. Únete gratis.",
  keywords: [
    "contactos liberales canarias",
    "parejas liberales canarias",
    "ambiente liberal gran canaria",
    "club liberal tenerife",
    "contactos swinger canarias",
    "parejas canarias",
  ],
  authors: [{ name: "Contactos Turel" }],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Contactos",
  },
  icons: {
    apple: "/icons/icon-192.png",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "https://contactos.turel.es",
    siteName: "Contactos Liberales Canarias",
    title: "Contactos Liberales en Canarias | Club Liberal",
    description:
      "La comunidad liberal de Canarias. Contactos discretos para parejas y personas del ambiente liberal en las 8 islas.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Contactos Liberales Canarias",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contactos Liberales en Canarias",
    description: "La comunidad liberal de Canarias. Únete gratis.",
    images: ["/images/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: "#141315",
};

export default function RootLayout({ children }) {
  // Navbar y Footer se renderizan siempre en el HTML (necesarios para que
  // /blog y /canarias/[isla] sean indexables con navegación real). La puerta
  // de edad sigue bloqueando visualmente todo el sitio: en "/" se superpone
  // como overlay a pantalla completa (ver GateScreen/page.js) y el resto de
  // rutas protegidas ya redirigen a "/" en middleware.js si falta la cookie.
  return (
    // Las variables de next/font van en <html> y no en <body>: theme.css
    // define --font-display/--font-body en :root a partir de ellas, y una
    // variable CSS solo puede usarse en el elemento donde existe o sus
    // descendientes. En <body> quedaban fuera de :root y toda la web caía
    // a la fuente del sistema.
    <html lang="es" className={`${instrumentSerif.variable} ${instrumentSans.variable}`}>
      <body
        style={{ background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-body)" }}
      >
        <Providers>
          <Navbar />
          <div style={{ flex: 1 }}>{children}</div>
          <Footer />
        </Providers>
        <CookieConsent />
      </body>
    </html>
  );
}
