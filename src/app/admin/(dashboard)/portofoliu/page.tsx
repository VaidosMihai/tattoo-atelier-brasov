import { PortfolioManagerClient } from "@/components/admin/PortfolioManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage() {
  await requireAdminPageSession();
  const [works, categories] = await Promise.all([
    prisma.tattooWork.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
    prisma.styleCategory.findMany({
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return <PortfolioManagerClient initialWorks={works} categories={categories} />;
}
