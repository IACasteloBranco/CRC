"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm({ token, invalidToken }: { token: string | null; invalidToken: boolean }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState(invalidToken ? "O link expirou ou não é válido." : "");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return setMessage("Solicite um novo link de recuperação.");
    if (password !== confirmation) return setMessage("As senhas não coincidem.");

    setPending(true);
    setMessage("");
    try {
      const { error } = await authClient.resetPassword({ newPassword: password, token });
      if (error) throw new Error("reset failed");
      setMessage("Senha alterada. Você já pode entrar.");
    } catch {
      setMessage("Não foi possível alterar a senha. Solicite um novo link.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="auth-card" aria-labelledby="reset-title">
        <div className="brand-mark" aria-hidden="true">CRC</div>
        <p className="eyebrow">Acesso interno</p>
        <h1 id="reset-title">Criar nova senha</h1>
        <p className="description">Escolha uma senha com pelo menos oito caracteres.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field">
            Nova senha
            <input
              autoComplete="new-password"
              minLength={8}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <label className="field">
            Confirmar senha
            <input
              autoComplete="new-password"
              minLength={8}
              type="password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              required
            />
          </label>
          <p className="message" role="status" aria-live="polite">{message}</p>
          <button className="primary-button" type="submit" disabled={pending || !token}>
            {pending ? "Salvando…" : "Salvar senha"}
          </button>
        </form>
        <p className="form-footer"><Link href="/">Voltar ao login</Link></p>
      </section>
    </main>
  );
}
