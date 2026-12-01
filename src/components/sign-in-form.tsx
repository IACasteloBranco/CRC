"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) {
        setMessage("E-mail ou senha inválidos.");
        return;
      }
      router.push("/inicio");
    } catch {
      setMessage("Não foi possível entrar agora. Tente novamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="auth-card" aria-labelledby="sign-in-title">
        <div className="brand-mark" aria-hidden="true">CRC</div>
        <p className="eyebrow">Central de Relacionamento com o Cliente</p>
        <h1 id="sign-in-title">Entrar na CRC</h1>
        <p className="description">Acesso interno à central de canais da empresa.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field">
            E-mail
            <input
              autoComplete="username"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="field">
            Senha
            <input
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <p className="message" role="status" aria-live="polite">{message}</p>
          <button className="primary-button" type="submit" disabled={pending}>
            {pending ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p className="form-footer"><Link href="/esqueci-senha">Recuperar senha</Link></p>
      </section>
    </main>
  );
}
