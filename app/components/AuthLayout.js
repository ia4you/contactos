import Link from "next/link";
import { RegistroCTA } from "./RegistroCTA";

function estiloPestana(activa) {
  return {
    flex: 1,
    textAlign: "center",
    padding: "11px 0",
    fontFamily: "var(--font-body)",
    fontSize: 14,
    fontWeight: activa ? 700 : 600,
    textDecoration: "none",
    borderRadius: "var(--r-pill)",
    color: activa ? "var(--bg)" : "var(--text-secondary)",
    background: activa ? "var(--text)" : "transparent",
  };
}

// Sin `activo` (recuperar contraseña) no se muestran las pestañas.
export function AuthLayout({ activo, children }) {
  return (
    <main className="auth-layout">
      <aside className="auth-layout__cita">
        <div className="auth-layout__cita-fija">
          <p className="auth-layout__texto">
            &ldquo;Lo que sucede entre nosotros, permanece entre nosotros.&rdquo;
          </p>
          <hr className="auth-layout__regla" />
        </div>
      </aside>

      <div className="auth-layout__form">
        <div style={{ width: "100%", maxWidth: 420 }}>
          {activo && (
            <div style={{ display: "flex", gap: 4, padding: 4, border: "1px solid var(--line-strong)", borderRadius: "var(--r-pill)", marginBottom: 40 }}>
              <Link href="/login" style={estiloPestana(activo === "login")}>
                Acceder
              </Link>
              <RegistroCTA location="auth_tab" style={estiloPestana(activo === "registro")}>
                Crear perfil
              </RegistroCTA>
            </div>
          )}

          {children}
        </div>
      </div>
    </main>
  );
}
