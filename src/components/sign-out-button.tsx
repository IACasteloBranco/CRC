"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    try {
      await authClient.signOut();
      router.push("/");
    } finally {
      setPending(false);
    }
  }

  return (
    <button className="primary-button" type="button" onClick={handleClick} disabled={pending}>
      {pending ? "Saindo…" : "Sair"}
    </button>
  );
}
