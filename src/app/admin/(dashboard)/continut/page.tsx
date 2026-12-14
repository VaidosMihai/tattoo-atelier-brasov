import { ContentManagerClient } from "@/components/admin/ContentManagerClient";
import { requireAdminPageSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireAdminPageSession();
  const settings = await getSiteSettings();
  return <ContentManagerClient initialSettings={settings} />;
}
