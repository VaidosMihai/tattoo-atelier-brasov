import { z } from "zod";

const optionalHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Link-ul trebuie să înceapă cu http:// sau https://." }
  )
  .optional()
  .default("");

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Adresă de e-mail invalidă."),
  password: z.string().min(6, "Parola este obligatorie."),
});

export const siteSettingsUpdateSchema = z.object({
  artistName: z.string().trim().min(2).max(120),
  studioName: z.string().trim().min(2).max(120),
  logoText: z.string().trim().min(1).max(60),
  logoUrl: z.string().trim().max(300).optional().default(""),
  heroBackgroundUrl: z.string().trim().min(1).max(300),
  heroTagline: z.string().trim().min(3).max(200),
  heroSubtitle: z.string().trim().min(3).max(600),
  aboutShortTitle: z.string().trim().min(2).max(160),
  aboutShortText: z.string().trim().min(10).max(1500),
  aboutPassionText: z.string().trim().min(10).max(1500),
  aboutStylesSummary: z.string().trim().min(5).max(500),
  artistPortraitUrl: z.string().trim().min(1).max(300),
  aboutLongBio: z.string().trim().min(10).max(4000),
  aboutExperience: z.string().trim().min(10).max(2500),
  aboutTechniques: z.string().trim().min(10).max(2500),
  aboutPhilosophy: z.string().trim().min(10).max(2500),
  aboutWorkflow: z.string().trim().min(10).max(2500),
  pricingDisclaimer: z.string().trim().min(10).max(600),
  phone: z.string().trim().min(4).max(40),
  email: z.string().trim().email("Adresă de e-mail invalidă.").max(160),
  city: z.string().trim().min(2).max(80),
  addressNote: z.string().trim().max(300).optional().default(""),
  instagramUrl: optionalHttpUrl,
  tiktokUrl: optionalHttpUrl,
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Numele categoriei este obligatoriu.").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Slug-ul este obligatoriu.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug-ul poate conține doar litere mici, cifre și cratimă."),
  coverImageUrl: z.string().trim().min(1, "Imaginea reprezentativă este obligatorie.").max(300),
  shortDescription: z.string().trim().min(10).max(1000),
  techniquesDescription: z.string().trim().min(10).max(2000),
  processDescription: z.string().trim().min(10).max(2000),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  isDemoPlaceholder: z.boolean().default(false),
});

export const tattooWorkSchema = z.object({
  title: z.string().trim().min(2, "Titlul este obligatoriu.").max(140),
  description: z.string().trim().max(1000).optional().default(""),
  imageUrl: z.string().trim().min(1, "Imaginea este obligatorie.").max(300),
  categoryId: z.string().trim().min(1, "Categoria este obligatorie."),
  bodyZone: z.string().trim().max(100).optional().default(""),
  sessionDuration: z.string().trim().max(100).optional().default(""),
  featured: z.boolean().default(false),
  isDemoPlaceholder: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const pricingTierSchema = z.object({
  name: z.string().trim().min(2).max(100),
  priceLabel: z.string().trim().min(2).max(100),
  durationEstimate: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(800),
  includesText: z.string().trim().max(800).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  isDemoPlaceholder: z.boolean().default(false),
});

export const aftercareStepSchema = z.object({
  stepNumber: z.coerce.number().int().min(1).max(20),
  title: z.string().trim().min(2).max(140),
  timeframe: z.string().trim().min(2).max(80),
  iconKey: z.string().trim().min(2).max(40),
  imageUrl: z.string().trim().max(300).optional().default(""),
  summary: z.string().trim().min(5).max(500),
  details: z.string().trim().min(10).max(1500),
  doList: z.string().trim().max(1000).optional().default(""),
  dontList: z.string().trim().max(1000).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const reviewSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().trim().min(5).max(1500),
  tattooImageUrl: z.string().trim().max(300).optional().default(""),
  styleLabel: z.string().trim().max(80).optional().default(""),
  isDemoPlaceholder: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const faqItemSchema = z.object({
  question: z.string().trim().min(5).max(250),
  answer: z.string().trim().min(5).max(2000),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isPublished: z.boolean().default(true),
});
