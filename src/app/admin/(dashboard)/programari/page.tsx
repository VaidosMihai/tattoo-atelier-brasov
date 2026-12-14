import { BookingsInboxClient } from "@/components/admin/BookingsInboxClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  await requireAdminPageSession();
  const bookings = await prisma.bookingRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <BookingsInboxClient initialBookings={bookings} />;
}
