import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { resolveTenantForUser } from "@/lib/tenant";

const tenantIds: string[] = [];
const userIds: string[] = [];

afterAll(async () => {
  if (userIds.length) await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  if (tenantIds.length) await prisma.tenant.deleteMany({ where: { id: { in: tenantIds } } });
  await prisma.$disconnect();
});

describe("tenant membership database access", () => {
  it("resolves one membership and refuses ambiguous tenant access", async () => {
    const uniqueId = randomUUID();
    const firstTenant = await prisma.tenant.create({
      data: { name: "CRC test tenant", slug: `test-${uniqueId}-a` },
    });
    tenantIds.push(firstTenant.id);
    const secondTenant = await prisma.tenant.create({
      data: { name: "CRC test tenant 2", slug: `test-${uniqueId}-b` },
    });
    tenantIds.push(secondTenant.id);

    const user = await prisma.user.create({
      data: {
        name: "CRC Test User",
        email: `crc-test-${uniqueId}@example.test`,
        emailVerified: false,
      },
    });
    userIds.push(user.id);

    expect(await resolveTenantForUser(user.id)).toEqual({ kind: "unassigned" });

    await prisma.tenantMembership.create({
      data: { tenantId: firstTenant.id, userId: user.id },
    });
    expect(await resolveTenantForUser(user.id)).toMatchObject({
      kind: "active",
      membership: { tenantId: firstTenant.id },
    });

    await prisma.tenantMembership.create({
      data: { tenantId: secondTenant.id, userId: user.id },
    });
    expect(await resolveTenantForUser(user.id)).toEqual({ kind: "selection-required" });
  });
});
