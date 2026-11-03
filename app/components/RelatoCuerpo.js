import Image from "next/image";
import Link from "next/link";
import { extracto, relatoImagenSrc } from "@/lib/relatos";

// Cuerpo de un relato: imagen opcional + texto. En listas (feed, perfil) va
// recortado con «Leer más» hacia /relatos/[id]; en la ficha (`completo`) entero.
export function RelatoCuerpo({ id, contenido, imagen, completo }) {
  return (
    <>
      {imagen && (
        <div className="tarjeta-feed__media" style={{ position: "relative", aspectRatio: "16 / 9", marginTop: 14 }}>
          <Image
            sizes="(max-width: 720px) 100vw, 680px"
            src={relatoImagenSrc(imagen)}
            alt=""
            fill
            draggable={false}
            style={{ objectFit: "cover" }}
          />
        </div>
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
