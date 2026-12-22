import { describe, expect, it } from "vitest";
import { getEmailNotificationConfig } from "@/lib/notifications";
import { buildOgImageUrl, buildPageMetadata } from "@/lib/seo";

describe("SEO OpenGraph logo & email notification config", () => {
  it("builds main and review OG image URLs", () => {
    expect(buildOgImageUrl("main")).toMatch(/\/api\/og$/);
    expect(buildOgImageUrl("review")).toMatch(/\/api\/og\?variant=review$/);
  });

  it("includes default OG and Twitter card images in buildPageMetadata", () => {
    const meta = buildPageMetadata({
      title: "Bobiink Brașov",
      description: "Studio de tatuaje",
      path: "/portofoliu",
    });

    const ogImages = Array.isArray(meta.openGraph?.images)
      ? meta.openGraph.images
      : [];
    expect(ogImages.length).toBeGreaterThan(0);
    expect(JSON.stringify(ogImages[0])).toContain("/api/og");

    const twitter = meta.twitter as
      | { card?: string; images?: string[] }
      | undefined;
    expect(twitter?.card).toBe("summary_large_image");
    expect(twitter?.images?.[0]).toContain("/api/og");
  });

  it("resolves email notification modes accurately", () => {
    expect(
      getEmailNotificationConfig("claudiuboboc1999@gmail.com", {
        RESEND_API_KEY: "re_test_123",
      })
    ).toEqual({
      mode: "resend",
      targetEmail: "claudiuboboc1999@gmail.com",
    });

    expect(
      getEmailNotificationConfig("claudiuboboc1999@gmail.com", {
        SMTP_HOST: "smtp.gmail.com",
        SMTP_USER: "bot@gmail.com",
        SMTP_PASS: "app-password",
      })
    ).toEqual({
      mode: "smtp",
      targetEmail: "claudiuboboc1999@gmail.com",
    });

    expect(
      getEmailNotificationConfig("claudiuboboc1999@gmail.com", {
        FORMSUBMIT_ENABLED: "true",
      })
    ).toEqual({
      mode: "formsubmit",
      targetEmail: "claudiuboboc1999@gmail.com",
    });

    expect(
      getEmailNotificationConfig("contact@exemplu-atelier.ro", {
        FORMSUBMIT_ENABLED: "true",
      })
    ).toEqual({
      mode: "unconfigured",
      targetEmail: null,
    });
  });
});
