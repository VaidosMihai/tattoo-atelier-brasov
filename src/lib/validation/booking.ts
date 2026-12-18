import { z } from "zod";

export const BOOKING_STATUSES = [
  "PENDING_REVIEW",
  "NEEDS_INFO",
  "CONFIRMED",
  "DECLINED",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING_REVIEW: "În așteptarea confirmării",
  NEEDS_INFO: "Necesită detalii suplimentare",
  CONFIRMED: "Confirmată",
  DECLINED: "Respinsă / Indisponibil",
};

export const BOOKING_ANYTIME_DATE = "Oricând";

export function isAnytimePreferredDate(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized === "oricând" ||
    normalized === "oricand" ||
    normalized === "anytime"
  );
}

export function isDateNotInPast(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayIso = `${yyyy}-${mm}-${dd}`;
  return dateStr >= todayIso;
}

export const bookingSubmissionSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Numele și prenumele trebuie să conțină cel puțin 2 caractere.")
    .max(120, "Numele este prea lung (maxim 120 de caractere)."),
  phone: z
    .string()
    .trim()
    .min(7, "Te rugăm să introduci un număr de telefon valid.")
    .max(30, "Numărul de telefon este prea lung.")
    .regex(/^[+0-9\s()-]{7,30}$/, "Formatul numărului de telefon nu este valid."),
  email: z
    .string()
    .trim()
    .email("Te rugăm să introduci o adresă de e-mail validă.")
    .max(160, "Adresa de e-mail este prea lungă."),
  desiredStyle: z
    .string()
    .trim()
    .max(100, "Stilul selectat este prea lung.")
    .optional()
    .default(""),
  bodyZone: z
    .string()
    .trim()
    .min(2, "Te rugăm să specifici zona corpului.")
    .max(100, "Zona corpului este prea lungă."),
  approxSize: z
    .string()
    .trim()
    .min(2, "Te rugăm să indici dimensiunea aproximativă.")
    .max(100, "Dimensiunea este prea lungă."),
  projectDescription: z
    .string()
    .trim()
    .min(10, "Descrie proiectul tău în cel puțin 10 caractere.")
    .max(2000, "Descrierea proiectului poate avea maxim 2000 de caractere."),
  preferredDate: z
    .string()
    .trim()
    .refine(
      (value) => isAnytimePreferredDate(value) || isDateNotInPast(value),
      {
        message:
          "Data preferată trebuie să fie astăzi, o dată viitoare sau Oricând.",
      }
    )
    .transform((value) =>
      isAnytimePreferredDate(value) ? BOOKING_ANYTIME_DATE : value
    ),
});

export type BookingSubmissionInput = z.infer<typeof bookingSubmissionSchema>;

export const adminBookingUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
  artistNotes: z.string().trim().max(2000).optional().default(""),
});
