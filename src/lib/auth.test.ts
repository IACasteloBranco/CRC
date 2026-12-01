import { describe, expect, it } from "vitest";
import { auth } from "@/lib/auth";

describe("internal authentication", () => {
  it("does not allow public user registration", async () => {
    const response = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          origin: "http://localhost:3000",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "Public User",
          email: "public-user@example.test",
          password: "not-a-real-password",
        }),
      }),
    );

    expect(response.ok).toBe(false);
  });
});
