import { clearAdminSessionCookie } from "@/lib/auth";
import { jsonOk } from "@/lib/errors";

export async function POST() {
  await clearAdminSessionCookie();
  return jsonOk({ ok: true });
}
