import { PricingManagerClient } from "@/components/admin/PricingManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPricingPage() {
  await requireAdminPageSession();
  const tiers = await prisma.pricingTier.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return <PricingManagerClient initialTiers={tiers} />;
}
