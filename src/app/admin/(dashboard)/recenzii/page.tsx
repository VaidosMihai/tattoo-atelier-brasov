import { ReviewsManagerClient } from "@/components/admin/ReviewsManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdminPageSession();
  const [reviews, invites] = await Promise.all([
    prisma.review.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.reviewInvite.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);
  return (
    <ReviewsManagerClient initialReviews={reviews} initialInvites={invites} />
  );
}
