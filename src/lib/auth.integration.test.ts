import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { auth, createAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const userIds: string[] = [];

afterAll(async () => {
  if (userIds.length) await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
});

describe("internal authentication database access", () => {
  it("signs in a provisioned user while public signup remains disabled", async () => {
    const email = `crc-auth-${randomUUID()}@example.test`;
    const password = `${randomUUID()}aA1!`;
    const { user } = await createAuth({ allowSignUp: true }).api.signUpEmail({
      body: { name: "CRC Integration User", email, password },
    });
    userIds.push(user.id);

    const response = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }),
    );

    expect(response.ok).toBe(true);
    expect(await response.json()).toMatchObject({ user: { id: user.id, email } });
  });
});
