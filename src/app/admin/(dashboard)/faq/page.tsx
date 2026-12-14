import { FaqManagerClient } from "@/components/admin/FaqManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminFaqPage() {
  await requireAdminPageSession();
  const items = await prisma.faqItem.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return <FaqManagerClient initialItems={items} />;
}
