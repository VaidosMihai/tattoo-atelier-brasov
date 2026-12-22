import { requireAdminSession } from "@/lib/auth";
import { AppError, jsonError, jsonOk } from "@/lib/errors";
import {
  getEmailNotificationConfig,
  sendTestNotificationEmail,
} from "@/lib/notifications";
import { getSiteSettings } from "@/lib/queries";

export async function POST() {
  try {
    await requireAdminSession();

    const settings = await getSiteSettings();
    const config = getEmailNotificationConfig(settings.email);

    if (config.mode === "unconfigured" || !config.targetEmail) {
      throw new AppError(
        "Nu este setată o adresă de e-mail validă. Actualizează câmpul E-mail din /admin/continut.",
        400,
        "EMAIL_UNCONFIGURED"
      );
    }

    if (config.mode === "resend" || config.mode === "smtp") {
      const ok = await sendTestNotificationEmail(settings.email);
      if (!ok) {
        throw new AppError(
          `Serverul ${config.mode.toUpperCase()} nu a putut trimite e-mailul de test către ${config.targetEmail}. Verifică variabilele de mediu din Vercel.`,
          502,
          "EMAIL_SEND_FAILED"
        );
      }
      return jsonOk({
        ok: true,
        mode: config.mode,
        targetEmail: config.targetEmail,
        message: `E-mailul de test a fost trimis prin ${config.mode.toUpperCase()} către ${config.targetEmail}. Verifică Inbox / Spam.`,
      });
    }

    return jsonOk({
      ok: true,
      mode: "formsubmit",
      targetEmail: config.targetEmail,
      message: "Client FormSubmit test ready.",
    });
  } catch (error) {
    return jsonError(error);
  }
}
