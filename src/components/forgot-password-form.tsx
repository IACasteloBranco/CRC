"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });
      if (error) throw new Error("request failed");
      setMessage("Se o e-mail estiver cadastrado, enviaremos um link de recuperação.");
    } catch {
      setMessage("Não foi possível solicitar a recuperação agora. Tente novamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="auth-card" aria-labelledby="forgot-title">
        <div className="brand-mark" aria-hidden="true">CRC</div>
        <p className="eyebrow">Acesso interno</p>
        <h1 id="forgot-title">Recuperar senha</h1>
        <p className="description">Informe seu e-mail corporativo para receber o link de recuperação.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field">
            E-mail
            <input
              autoComplete="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <p className="message" role="status" aria-live="polite">{message}</p>
          <button className="primary-button" type="submit" disabled={pending}>
            {pending ? "Enviando…" : "Enviar link"}
          </button>
        </form>
        <p className="form-footer"><Link href="/">Voltar ao login</Link></p>
      </section>
    </main>
  );
}
