import { describe, expect, it } from "vitest";
import {
  createReviewInviteSchema,
  generateReviewInviteToken,
  getReviewInviteStatus,
  MAX_REVIEW_PHOTOS,
  parseReviewPhotos,
  publicReviewSubmissionSchema,
  REVIEW_TOKEN_REGEX,
} from "@/lib/validation/review-invite";

describe("review-invite helpers", () => {
  it("generates unique URL-safe random tokens matching REVIEW_TOKEN_REGEX", () => {
    const t1 = generateReviewInviteToken();
    const t2 = generateReviewInviteToken();
    expect(t1).not.toBe(t2);
    expect(REVIEW_TOKEN_REGEX.test(t1)).toBe(true);
    expect(REVIEW_TOKEN_REGEX.test(t2)).toBe(true);
    expect(MAX_REVIEW_PHOTOS).toBe(3);
  });

  it("validates createReviewInviteSchema defaults and limits", () => {
    const parsed = createReviewInviteSchema.parse({});
    expect(parsed).toEqual({
      clientName: "",
      styleLabel: "",
      bookingId: "",
      expiresInDays: 30,
    });

    expect(createReviewInviteSchema.safeParse({ expiresInDays: 0 }).success).toBe(false);
    expect(createReviewInviteSchema.safeParse({ expiresInDays: 400 }).success).toBe(false);
  });

  it("validates publicReviewSubmissionSchema correctly", () => {
    const valid = publicReviewSubmissionSchema.safeParse({
      clientName: "Maria Pop",
      rating: "5",
      styleLabel: "Fine Line",
      content: "Experiență extraordinară, atelier foarte curat și atenție la detalii!",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.rating).toBe(5);
    }

    expect(
      publicReviewSubmissionSchema.safeParse({
        clientName: "A",
        rating: 5,
        content: "Text suficient de lung.",
      }).success
    ).toBe(false);

    expect(
      publicReviewSubmissionSchema.safeParse({
        clientName: "Maria",
        rating: 6,
        content: "Text suficient de lung.",
      }).success
    ).toBe(false);

    expect(
      publicReviewSubmissionSchema.safeParse({
        clientName: "Maria",
        rating: 4,
        content: "Scurt",
      }).success
    ).toBe(false);
  });

  it("resolves invite status accurately", () => {
    const now = new Date("2026-12-22T12:00:00Z");
    expect(
      getReviewInviteStatus(
        { usedAt: null, expiresAt: "2027-01-22T12:00:00Z" },
        now
      )
    ).toBe("active");
    expect(getReviewInviteStatus({ usedAt: null, expiresAt: null }, now)).toBe(
      "active"
    );
    expect(
      getReviewInviteStatus(
        { usedAt: "2026-12-22T11:00:00Z", expiresAt: "2027-01-22T12:00:00Z" },
        now
      )
    ).toBe("used");
    expect(
      getReviewInviteStatus(
        { usedAt: null, expiresAt: "2026-12-21T12:00:00Z" },
        now
      )
    ).toBe("expired");
  });

  it("deduplicates and safely parses review photos", () => {
    expect(parseReviewPhotos("", "[]")).toEqual([]);
    expect(parseReviewPhotos("/a.jpg", "not-json")).toEqual(["/a.jpg"]);
    expect(
      parseReviewPhotos(
        "/a.jpg",
        JSON.stringify(["/a.jpg", "/b.jpg", "", "/c.jpg", "/b.jpg"])
      )
    ).toEqual(["/a.jpg", "/b.jpg", "/c.jpg"]);
    expect(
      parseReviewPhotos("", JSON.stringify(["/b.jpg", "/c.jpg"]))
    ).toEqual(["/b.jpg", "/c.jpg"]);
  });
});
