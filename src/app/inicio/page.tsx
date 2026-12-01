import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { auth } from "@/lib/auth";
import { resolveTenantForUser } from "@/lib/tenant";

export default function HomePage() {
  return (
    <Suspense fallback={<main className="page-shell"><p role="status">Verificando acesso...</p></main>}>
      <AuthenticatedHomePage />
    </Suspense>
  );
}

async function AuthenticatedHomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");

  const tenantResolution = await resolveTenantForUser(session.user.id);

  if (tenantResolution.kind !== "active") {
    return (
      <main className="page-shell">
        <section className="account-card" aria-labelledby="access-title">
          <p className="eyebrow">Acesso CRC</p>
          <h1 id="access-title">Acesso não configurado</h1>
          <p className="description">
            {tenantResolution.kind === "unassigned"
              ? "Seu usuário ainda não está associado ao tenant da empresa."
              : "Seu usuário está associado a mais de um tenant. A seleção de empresas ainda não está disponível."}
          </p>
          <SignOutButton />
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <section className="account-card" aria-labelledby="welcome-title">
        <div className="brand-mark" aria-hidden="true">CRC</div>
        <p className="eyebrow">Fundação local · CRC-01</p>
        <h1 id="welcome-title">Acesso confirmado</h1>
        <div className="account-details">
          <p><strong>Usuário</strong><br />{session.user.name} · {session.user.email}</p>
          <p><strong>Tenant</strong><br />{tenantResolution.membership.tenant.name}</p>
        </div>
        <p className="description">A autenticação e o vínculo com a empresa estão ativos.</p>
        <SignOutButton />
      </section>
    </main>
  );
}
