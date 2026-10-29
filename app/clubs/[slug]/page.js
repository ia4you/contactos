import { ClubDetalleShell } from "./ClubDetalleShell";

export default function ClubDetallePage({ params }) {
  return <ClubDetalleShell slug={params.slug} />;
}
