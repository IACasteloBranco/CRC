import nodemailer from "nodemailer";

export async function sendPasswordResetEmail({ to, url }: { to: string; url: string }) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? "1025");

  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_HOST and a valid SMTP_PORT are required to send reset emails");
  }

  const transport = nodemailer.createTransport({ host, port, secure: false });
  await transport.sendMail({
    from: process.env.SMTP_FROM ?? "CRC <no-reply@localhost>",
    to,
    subject: "Recuperação de senha da CRC",
    text: `Use este link para redefinir sua senha: ${url}`,
  });
}
