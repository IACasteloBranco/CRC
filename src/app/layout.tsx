import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRC | Central de Relacionamento com o Cliente",
  description: "Acesso interno à Central de Relacionamento com o Cliente.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
