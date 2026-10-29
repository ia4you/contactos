import Image from "next/image";

// Imagen de evento completa (contain) dentro de un 4:5 (una sola altura para todas las tarjetas); el sobrante se rellena
// con la misma imagen ampliada y desenfocada (letterbox blur). Con una foto
// horizontal el fondo desenfocado rellena arriba y abajo.
export default function ImagenEvento({ src, sizes, unoptimized, className, style, draggable, onContextMenu, children }) {
  return (
    <div className={className} style={{ position: "relative", width: "100%", aspectRatio: "4 / 5", overflow: "hidden", background: "var(--surface-2, var(--surface))", ...style }}>
      <Image src={src} alt="" aria-hidden fill sizes={sizes} unoptimized={unoptimized} style={{ objectFit: "cover", filter: "blur(24px) brightness(0.7)", transform: "scale(1.15)" }} />
      <Image src={src} alt="" fill sizes={sizes} unoptimized={unoptimized} draggable={draggable} onContextMenu={onContextMenu} style={{ objectFit: "contain" }} />
      {children}
    </div>
  );
}
