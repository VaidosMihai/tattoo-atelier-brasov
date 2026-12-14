import { AftercareSection } from "@/components/home/AftercareSection";
import { getAftercareSteps } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Aftercare — Îngrijirea Tatuajului",
  description:
    "Ghid vizual complet în 6 etape pentru îngrijirea și vindecarea optimă a tatuajului tău.",
  path: "/aftercare",
});

export default async function AftercarePage() {
  const steps = await getAftercareSteps();
  return <AftercareSection steps={steps} headingLevel="h1" />;
}
