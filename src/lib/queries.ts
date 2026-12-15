import { cache } from "react";
import { prisma } from "./db";

export const getSiteSettings = cache(async () => {
  const existing = await prisma.siteSettings.findUnique({
    where: { id: "default" },
  });
  if (existing) {
    return existing;
  }
  return prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      artistName: "[Nume Artist — Editabil din Admin]",
      studioName: "[Nume Atelier — Editabil din Admin]",
      logoText: "ATELIER NOIR",
      logoUrl: "",
      heroBackgroundUrl: "/images/demo/hero-bg.jpg",
      heroTagline: "Artă permanentă în tuș, umbră și disciplină.",
      heroSubtitle:
        "[Text introductiv editabil — Realism, Black & Grey, compoziții gotice și lucrări personalizate în Brașov.]",
      aboutShortTitle: "Precizie, atmosferă și respect pentru piele",
      aboutShortText: "[Prezentare scurtă — Editabil din Admin]",
      aboutPassionText: "[Pasiune pentru artă — Editabil din Admin]",
      aboutStylesSummary:
        "Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line, Custom Designs",
      artistPortraitUrl: "/images/demo/artist-portrait.jpg",
      aboutLongBio: "[Biografie detaliată — Editabil din Admin]",
      aboutExperience: "[Experiență — Editabil din Admin]",
      aboutTechniques: "[Tehnici — Editabil din Admin]",
      aboutPhilosophy: "[Filosofie artistică — Editabil din Admin]",
      aboutWorkflow: "[Mod de lucru — Editabil din Admin]",
      pricingDisclaimer:
        "Prețul final depinde de dimensiunea tatuajului, complexitatea designului, zona corpului și timpul necesar execuției.",
      phone: "+40 7XX XXX XXX",
      email: "contact@exemplu-atelier.ro",
      city: "Brașov",
      addressNote: "[Zonă studio Brașov — Editabilă]",
      instagramUrl: "https://instagram.com/exemplu-atelier-brasov",
      tiktokUrl: "https://tiktok.com/@exemplu-atelier-brasov",
    },
  });
});

export async function getActiveStyleCategories() {
  return prisma.styleCategory.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { works: true } },
    },
  });
}

export const getCategoryBySlug = cache(async (slug: string) => {
  return prisma.styleCategory.findFirst({
    where: { slug, isActive: true },
    include: {
      works: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      },
    },
  });
});

export async function getAllPublishedWorks() {
  return prisma.tattooWork.findMany({
    where: { category: { isActive: true } },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      category: {
        select: { id: true, name: true, slug: true },
      },
    },
  });
}

export async function getActivePricingTiers() {
  return prisma.pricingTier.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getAftercareSteps() {
  return prisma.aftercareStep.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

export async function getPublishedReviews() {
  return prisma.review.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPublishedFaqItems() {
  return prisma.faqItem.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getHomePageData() {
  const [
    settings,
    categories,
    pricingTiers,
    aftercareSteps,
    reviews,
    faqItems,
  ] = await Promise.all([
    getSiteSettings(),
    getActiveStyleCategories(),
    getActivePricingTiers(),
    getAftercareSteps(),
    getPublishedReviews(),
    getPublishedFaqItems(),
  ]);

  return {
    settings,
    categories,
    pricingTiers,
    aftercareSteps,
    reviews,
    faqItems,
  };
}
