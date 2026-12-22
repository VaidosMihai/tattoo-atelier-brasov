import { BookingsInboxClient } from "@/components/admin/BookingsInboxClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEmailNotificationConfig } from "@/lib/notifications";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  await requireAdminPageSession();
  const [bookings, settings] = await Promise.all([
    prisma.bookingRequest.findMany({
      orderBy: { createdAt: "desc" },
    }),
    getSiteSettings(),
  ]);

  const emailConfig = getEmailNotificationConfig(settings.email);

  return (
    <BookingsInboxClient
      initialBookings={bookings}
      emailConfig={emailConfig}
    />
  );
}
