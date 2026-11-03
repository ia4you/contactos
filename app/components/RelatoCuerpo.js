import Link from "next/link";
import { extracto, relatoImagenSrc } from "@/lib/relatos";
import ImagenEvento from "./ImagenEvento";

// Cuerpo de un relato: imagen opcional + texto. En listas (feed, perfil) va
// recortado con «Leer más» hacia /relatos/[id]; en la ficha (`completo`) entero.
export function RelatoCuerpo({ id, contenido, imagen, completo }) {
  return (
    <>
      {imagen && (
        <ImagenEvento
          className="tarjeta-feed__media"
          src={relatoImagenSrc(imagen)}
          sizes="(max-width: 720px) 100vw, 680px"
          draggable={false}
          style={{ marginTop: 14 }}
        />
      )}
      <p style={{ marginTop: 14, fontSize: 17, lineHeight: 1.6, color: "var(--text)", whiteSpace: "pre-wrap" }}>
        {completo ? contenido : extracto(contenido)}
      </p>
      {!completo && (
        <Link href={`/relatos/${id}`} className="btn-outline-gold" style={{ display: "inline-block", marginTop: 10 }}>
          Leer más
        </Link>
      )}
    </>
  );
}
