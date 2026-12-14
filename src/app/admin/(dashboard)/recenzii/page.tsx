import { ReviewsManagerClient } from "@/components/admin/ReviewsManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdminPageSession();
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
  });
  return <ReviewsManagerClient initialReviews={reviews} />;
}
