import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type TenantMembershipWithTenant = Prisma.TenantMembershipGetPayload<{
  include: { tenant: true };
}>;

export type TenantResolution =
  | { kind: "unassigned" }
  | { kind: "selection-required" }
  | { kind: "active"; membership: TenantMembershipWithTenant };

export function resolveTenantMemberships(
  memberships: TenantMembershipWithTenant[],
): TenantResolution {
  const [membership, secondMembership] = memberships;

  if (!membership) return { kind: "unassigned" };
  if (secondMembership) return { kind: "selection-required" };
  return { kind: "active", membership };
}

export async function resolveTenantForUser(userId: string): Promise<TenantResolution> {
  const memberships = await prisma.tenantMembership.findMany({
    where: { userId },
    include: { tenant: true },
    take: 2,
  });

  return resolveTenantMemberships(memberships);
}
