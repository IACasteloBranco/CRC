import { describe, expect, it } from "vitest";
import type { TenantMembershipWithTenant } from "@/lib/tenant";
import { resolveTenantMemberships } from "@/lib/tenant";

function membership(id: string, tenantId: string): TenantMembershipWithTenant {
  const now = new Date("2026-11-30T00:00:00.000Z");
  return {
    id,
    tenantId,
    userId: "user-1",
    role: "member",
    createdAt: now,
    tenant: {
      id: tenantId,
      name: `Tenant ${tenantId}`,
      slug: tenantId,
      createdAt: now,
      updatedAt: now,
    },
  };
}

describe("resolveTenantMemberships", () => {
  it("denies a user without tenant membership", () => {
    expect(resolveTenantMemberships([])).toEqual({ kind: "unassigned" });
  });

  it("resolves the one tenant available to a POC user", () => {
    expect(resolveTenantMemberships([membership("member-1", "internal")])).toMatchObject({
      kind: "active",
      membership: { tenantId: "internal" },
    });
  });

  it("does not choose an arbitrary tenant when a user has multiple memberships", () => {
    expect(
      resolveTenantMemberships([
        membership("member-1", "internal"),
        membership("member-2", "another"),
      ]),
    ).toEqual({ kind: "selection-required" });
  });
});
