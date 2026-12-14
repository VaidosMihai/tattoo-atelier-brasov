import { z } from "zod";

export const contactSubmissionSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Numele trebuie să conțină cel puțin 2 caractere.")
    .max(120, "Numele este prea lung."),
  email: z
    .string()
    .trim()
    .email("Te rugăm să introduci o adresă de e-mail validă.")
    .max(160),
  phone: z
    .string()
    .trim()
    .max(30, "Numărul de telefon este prea lung.")
    .optional()
    .default(""),
  subject: z
    .string()
    .trim()
    .max(150, "Subiectul este prea lung.")
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(10, "Mesajul trebuie să conțină cel puțin 10 caractere.")
    .max(2000, "Mesajul poate avea maxim 2000 de caractere."),
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
