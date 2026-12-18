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
  artistNameEn: z.string().trim().max(120).optional().default(""),
  studioName: z.string().trim().min(2).max(120),
  studioNameEn: z.string().trim().max(120).optional().default(""),
  logoText: z.string().trim().min(1).max(60),
  logoUrl: z.string().trim().max(300).optional().default(""),
  heroBackgroundUrl: z.string().trim().min(1).max(300),
  heroTagline: z.string().trim().min(3).max(200),
  heroTaglineEn: z.string().trim().max(200).optional().default(""),
  heroSubtitle: z.string().trim().min(3).max(600),
  heroSubtitleEn: z.string().trim().max(600).optional().default(""),
  aboutShortTitle: z.string().trim().min(2).max(160),
  aboutShortTitleEn: z.string().trim().max(160).optional().default(""),
  aboutShortText: z.string().trim().min(10).max(1500),
  aboutShortTextEn: z.string().trim().max(1500).optional().default(""),
  aboutPassionText: z.string().trim().min(10).max(1500),
  aboutPassionTextEn: z.string().trim().max(1500).optional().default(""),
  aboutStylesSummary: z.string().trim().min(5).max(500),
  aboutStylesSummaryEn: z.string().trim().max(500).optional().default(""),
  artistPortraitUrl: z.string().trim().min(1).max(300),
  aboutLongBio: z.string().trim().min(10).max(4000),
  aboutLongBioEn: z.string().trim().max(4000).optional().default(""),
  aboutExperience: z.string().trim().min(10).max(2500),
  aboutExperienceEn: z.string().trim().max(2500).optional().default(""),
  aboutTechniques: z.string().trim().min(10).max(2500),
  aboutTechniquesEn: z.string().trim().max(2500).optional().default(""),
  aboutPhilosophy: z.string().trim().min(10).max(2500),
  aboutPhilosophyEn: z.string().trim().max(2500).optional().default(""),
  aboutWorkflow: z.string().trim().min(10).max(2500),
  aboutWorkflowEn: z.string().trim().max(2500).optional().default(""),
  pricingDisclaimer: z.string().trim().min(10).max(600),
  pricingDisclaimerEn: z.string().trim().max(600).optional().default(""),
  phone: z.string().trim().min(4).max(40),
  email: z.string().trim().email("Adresă de e-mail invalidă.").max(160),
  city: z.string().trim().min(2).max(80),
  addressNote: z.string().trim().max(300).optional().default(""),
  addressNoteEn: z.string().trim().max(300).optional().default(""),
  instagramUrl: optionalHttpUrl,
  tiktokUrl: optionalHttpUrl,
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Numele categoriei este obligatoriu.").max(80),
  nameEn: z.string().trim().max(80).optional().default(""),
  slug: z
    .string()
    .trim()
    .min(2, "Slug-ul este obligatoriu.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug-ul poate conține doar litere mici, cifre și cratimă."),
  coverImageUrl: z.string().trim().min(1, "Imaginea reprezentativă este obligatorie.").max(300),
  shortDescription: z.string().trim().min(10).max(1000),
  shortDescriptionEn: z.string().trim().max(1000).optional().default(""),
  techniquesDescription: z.string().trim().max(2000).optional().default(""),
  techniquesDescriptionEn: z.string().trim().max(2000).optional().default(""),
  processDescription: z.string().trim().max(2000).optional().default(""),
  processDescriptionEn: z.string().trim().max(2000).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  isDemoPlaceholder: z.boolean().default(false),
});

export const tattooWorkSchema = z.object({
  title: z.string().trim().min(2, "Titlul este obligatoriu.").max(140),
  titleEn: z.string().trim().max(140).optional().default(""),
  description: z.string().trim().max(1000).optional().default(""),
  descriptionEn: z.string().trim().max(1000).optional().default(""),
  imageUrl: z.string().trim().min(1, "Imaginea este obligatorie.").max(300),
  categoryId: z.string().trim().min(1, "Categoria este obligatorie."),
  bodyZone: z.string().trim().max(100).optional().default(""),
  bodyZoneEn: z.string().trim().max(100).optional().default(""),
  sessionDuration: z.string().trim().max(100).optional().default(""),
  sessionDurationEn: z.string().trim().max(100).optional().default(""),
  featured: z.boolean().default(false),
  isDemoPlaceholder: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const pricingTierSchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().max(100).optional().default(""),
  priceLabel: z.string().trim().min(2).max(100),
  priceLabelEn: z.string().trim().max(100).optional().default(""),
  durationEstimate: z.string().trim().min(2).max(100),
  durationEstimateEn: z.string().trim().max(100).optional().default(""),
  description: z.string().trim().min(5).max(800),
  descriptionEn: z.string().trim().max(800).optional().default(""),
  includesText: z.string().trim().max(1500).optional().default(""),
  includesTextEn: z.string().trim().max(1500).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  isDemoPlaceholder: z.boolean().default(false),
});

export const aftercareStepSchema = z.object({
  stepNumber: z.coerce.number().int().min(1).max(20),
  title: z.string().trim().min(2).max(140),
  titleEn: z.string().trim().max(140).optional().default(""),
  timeframe: z.string().trim().min(2).max(80),
  timeframeEn: z.string().trim().max(80).optional().default(""),
  iconKey: z.string().trim().min(2).max(40),
  imageUrl: z.string().trim().max(300).optional().default(""),
  summary: z.string().trim().min(5).max(500),
  summaryEn: z.string().trim().max(500).optional().default(""),
  details: z.string().trim().min(10).max(1500),
  detailsEn: z.string().trim().max(1500).optional().default(""),
  doList: z.string().trim().max(1000).optional().default(""),
  doListEn: z.string().trim().max(1000).optional().default(""),
  dontList: z.string().trim().max(1000).optional().default(""),
  dontListEn: z.string().trim().max(1000).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
});

export const reviewSchema = z.object({
  clientName: z.string().trim().min(2).max(100),
  clientNameEn: z.string().trim().max(100).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().trim().min(5).max(1500),
  contentEn: z.string().trim().max(1500).optional().default(""),
  tattooImageUrl: z.string().trim().max(300).optional().default(""),
  styleLabel: z.string().trim().max(80).optional().default(""),
  styleLabelEn: z.string().trim().max(80).optional().default(""),
  isDemoPlaceholder: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const faqItemSchema = z.object({
  question: z.string().trim().min(5).max(250),
  questionEn: z.string().trim().max(250).optional().default(""),
  answer: z.string().trim().min(5).max(2000),
  answerEn: z.string().trim().max(2000).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isPublished: z.boolean().default(true),
});
