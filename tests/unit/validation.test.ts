import { describe, expect, it } from "vitest";
import { bookingSubmissionSchema, isDateNotInPast } from "@/lib/validation/booking";
import { contactSubmissionSchema } from "@/lib/validation/contact";
import { categorySchema } from "@/lib/validation/admin";

describe("Booking & Contact Validation Schemas", () => {
  it("accepts a valid future booking payload", () => {
    const result = bookingSubmissionSchema.safeParse({
      fullName: "Client Test",
      phone: "+40 722 000 111",
      email: "client@example.com",
      desiredStyle: "Gothic",
      bodyZone: "Antebraț",
      approxSize: "15 x 10 cm",
      projectDescription: "Doresc o compoziție gotică ornamentală cu contrast puternic.",
      preferredDate: "2027-06-15",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a past preferredDate", () => {
    expect(isDateNotInPast("2020-01-01")).toBe(false);
    const result = bookingSubmissionSchema.safeParse({
      fullName: "Client Test",
      phone: "+40 722 000 111",
      email: "client@example.com",
      desiredStyle: "Realism",
      bodyZone: "Braț",
      approxSize: "12 cm",
      projectDescription: "Descriere validă pentru proiect realist.",
      preferredDate: "2020-01-01",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("Data preferată");
    }
  });

  it("rejects invalid email and short description", () => {
    const result = bookingSubmissionSchema.safeParse({
      fullName: "A",
      phone: "123",
      email: "not-an-email",
      desiredStyle: "",
      bodyZone: "",
      approxSize: "",
      projectDescription: "scurt",
      preferredDate: "2027-06-15",
    });
    expect(result.success).toBe(false);
  });

  it("validates contact form payload", () => {
    const ok = contactSubmissionSchema.safeParse({
      fullName: "Vizitator Brașov",
      email: "vizitator@example.com",
      phone: "0722111222",
      subject: "Întrebare program",
      message: "Bună ziua, aș dori detalii despre disponibilitatea din luna viitoare.",
    });
    expect(ok.success).toBe(true);

    const bad = contactSubmissionSchema.safeParse({
      fullName: "V",
      email: "bad",
      message: "hi",
    });
    expect(bad.success).toBe(false);
  });

  it("enforces valid slug pattern on category creation", () => {
    const ok = categorySchema.safeParse({
      name: "Neo Traditional",
      slug: "neo-traditional",
      coverImageUrl: "/images/demo/cat-custom-designs.jpg",
      shortDescription: "Descriere stil suficient de lungă.",
      techniquesDescription: "Descriere tehnici utilizate în execuție.",
      processDescription: "Descriere proces de execuție pas cu pas.",
    });
    expect(ok.success).toBe(true);

    const bad = categorySchema.safeParse({
      name: "Bad Slug",
      slug: "Bad Slug!",
      coverImageUrl: "/images/demo/cat-custom-designs.jpg",
      shortDescription: "Descriere stil suficient de lungă.",
      techniquesDescription: "Descriere tehnici utilizate în execuție.",
      processDescription: "Descriere proces de execuție pas cu pas.",
    });
    expect(bad.success).toBe(false);
  });
});
