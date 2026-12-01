import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignInForm } from "@/components/sign-in-form";
import { auth } from "@/lib/auth";

export default function HomePage() {
  return (
    <Suspense fallback={<main className="page-shell"><p role="status">Carregando...</p></main>}>
      <SignInPage />
    </Suspense>
  );
}

async function SignInPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/inicio");
  return <SignInForm />;
}
