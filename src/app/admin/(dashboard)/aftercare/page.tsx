import { AftercareManagerClient } from "@/components/admin/AftercareManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminAftercarePage() {
  await requireAdminPageSession();
  const steps = await prisma.aftercareStep.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return <AftercareManagerClient initialSteps={steps} />;
}
