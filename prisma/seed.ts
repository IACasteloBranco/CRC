import "dotenv/config";
import { createAuth } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

async function seed() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const name = process.env.INITIAL_ADMIN_NAME?.trim() || "Administrador CRC";

  if (!email || !password || password.length < 8) {
    throw new Error("Set INITIAL_ADMIN_EMAIL and an INITIAL_ADMIN_PASSWORD with at least 8 characters");
  }

  const tenant = await prisma.tenant.upsert({
    where: { slug: "interno" },
    update: {},
    create: { name: "Empresa interna", slug: "interno" },
  });

  const existingUser = await prisma.user.findUnique({ where: { email } });
  let userId = existingUser?.id;
  if (!userId) {
    const seedAuth = createAuth({ allowSignUp: true });
    const result = await seedAuth.api.signUpEmail({ body: { email, password, name } });
    userId = result.user.id;
  }

  await prisma.tenantMembership.upsert({
    where: { tenantId_userId: { tenantId: tenant.id, userId } },
    update: {},
    create: { tenantId: tenant.id, userId, role: "admin" },
  });
}

seed()
  .catch(() => {
    console.error("CRC seed failed. Check the database and INITIAL_ADMIN_* settings.");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
