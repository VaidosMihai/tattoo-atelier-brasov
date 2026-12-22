import nodemailer from "nodemailer";
import { isPlaceholderEmail, resolveFormSubmitTarget } from "./formsubmit";

export interface BookingNotificationPayload {
  bookingId: string;
  fullName: string;
  phone: string;
  email: string;
  desiredStyle: string;
  preferredDate: string;
  bodyZone: string;
  approxSize: string;
}

export interface ContactNotificationPayload {
  messageId: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export type EmailNotificationMode =
  | "resend"
  | "smtp"
  | "formsubmit"
  | "unconfigured";

export interface EmailNotificationConfig {
  mode: EmailNotificationMode;
  targetEmail: string | null;
}

type NotificationEnv = Record<string, string | undefined>;

function resolveServerRecipient(
  fallbackToEmail?: string | null,
  env: NotificationEnv = process.env
): string | null {
  const envTo = env.NOTIFICATION_TO_EMAIL?.trim() || "";
  if (envTo && !isPlaceholderEmail(envTo)) {
    return envTo;
  }
  const fallback = fallbackToEmail?.trim() || "";
  if (fallback && !isPlaceholderEmail(fallback)) {
    return fallback;
  }
  return null;
}

export function getEmailNotificationConfig(
  siteEmail?: string | null,
  env: NotificationEnv = process.env
): EmailNotificationConfig {
  const serverRecipient = resolveServerRecipient(siteEmail, env);
  const resendKey = env.RESEND_API_KEY?.trim();
  if (resendKey && serverRecipient) {
    return { mode: "resend", targetEmail: serverRecipient };
  }

  const smtpHost = env.SMTP_HOST?.trim();
  const smtpUser = env.SMTP_USER?.trim();
  const smtpPass = env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass && serverRecipient) {
    return { mode: "smtp", targetEmail: serverRecipient };
  }

  const formSubmitTarget = resolveFormSubmitTarget(siteEmail, env);
  if (formSubmitTarget) {
    return { mode: "formsubmit", targetEmail: formSubmitTarget };
  }

  return { mode: "unconfigured", targetEmail: null };
}

async function sendEmail(
  subject: string,
  textBody: string,
  fallbackToEmail?: string | null
): Promise<boolean> {
  const toEmail = resolveServerRecipient(fallbackToEmail);
  const fromEmail =
    process.env.NOTIFICATION_FROM_EMAIL?.trim() || "noreply@atelier-brasov.local";

  if (!toEmail) {
    return false;
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text: textBody,
      }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || "587");
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure: port === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      subject,
      text: textBody,
    });
    return true;
  }

  return false;
}

export async function sendTestNotificationEmail(
  fallbackToEmail?: string | null
): Promise<boolean> {
  const subject = "Test notificări programări — Tattoo Atelier Brașov";
  const body = [
    "Acesta este un e-mail de test trimis din panoul /admin/programari.",
    "Dacă ai primit acest mesaj, notificările pentru solicitările noi de programare funcționează corect.",
  ].join("\n\n");
  return sendEmail(subject, body, fallbackToEmail);
}

export async function notifyNewBooking(
  payload: BookingNotificationPayload,
  fallbackToEmail?: string | null
): Promise<boolean> {
  try {
    const styleDisplay = payload.desiredStyle.trim() || "Nespecificat";
    const subject = payload.desiredStyle.trim()
      ? `Solicitare nouă de programare (${payload.desiredStyle.trim()}) — ${payload.fullName}`
      : `Solicitare nouă de programare — ${payload.fullName}`;
    const body = [
      "Ai primit o solicitare nouă de programare (status: În așteptarea confirmării).",
      `ID: ${payload.bookingId}`,
      `Client: ${payload.fullName}`,
      `Telefon: ${payload.phone}`,
      `E-mail: ${payload.email}`,
      `Stil dorit: ${styleDisplay}`,
      `Zona corpului: ${payload.bodyZone}`,
      `Dimensiune: ${payload.approxSize}`,
      `Data preferată: ${payload.preferredDate}`,
      "",
      "Intră în panoul /admin/programari pentru a analiza referințele și a confirma disponibilitatea.",
    ].join("\n");

    return await sendEmail(subject, body, fallbackToEmail);
  } catch (err) {
    console.warn("Booking notification skipped due to error:", err);
    return false;
  }
}

export async function notifyNewContactMessage(
  payload: ContactNotificationPayload,
  fallbackToEmail?: string | null
): Promise<boolean> {
  try {
    const subject = `Mesaj nou de contact: ${payload.subject || payload.fullName}`;
    const body = [
      `ID mesaj: ${payload.messageId}`,
      `Nume: ${payload.fullName}`,
      `E-mail: ${payload.email}`,
      `Telefon: ${payload.phone || "-"}`,
      `Subiect: ${payload.subject || "-"}`,
      "",
      payload.message,
    ].join("\n");

    return await sendEmail(subject, body, fallbackToEmail);
  } catch (err) {
    console.warn("Contact notification skipped due to error:", err);
    return false;
  }
}
