import { MessagesInboxClient } from "@/components/admin/MessagesInboxClient";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdminPageSession();
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
  return <MessagesInboxClient initialMessages={messages} />;
}
