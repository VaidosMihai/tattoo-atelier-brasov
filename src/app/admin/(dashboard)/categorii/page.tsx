import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdminPageSession();
  const categories = await prisma.styleCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: { _count: { select: { works: true } } },
  });

  return <CategoriesManagerClient initialCategories={categories} />;
}
