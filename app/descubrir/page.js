import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { DescubrirShell } from "./DescubrirShell";

export const metadata = { title: "Descubrir", robots: { index: false } };

export default async function Descubrir() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return <DescubrirShell />;
}
