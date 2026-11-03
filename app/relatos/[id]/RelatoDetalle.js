"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PublicacionCard } from "../../feed/PublicacionCard";

export function RelatoDetalle({ publicacion, usuarioActualId }) {
  const router = useRouter();
  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 20px 80px" }}>
      <Link href="/feed" className="meta">← Volver al muro</Link>
      <div style={{ marginTop: 16 }}>
        <PublicacionCard publicacion={publicacion} usuarioActualId={usuarioActualId} completo onEliminar={() => router.push("/feed")} />
      </div>
    </div>
  );
}
