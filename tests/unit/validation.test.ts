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

  it("allows optional desiredStyle and normalizes 'Oricând' / 'Anytime' preferredDate", () => {
    const roResult = bookingSubmissionSchema.safeParse({
      fullName: "Client Flexibil",
      phone: "+40 722 000 111",
      email: "flexibil@example.com",
      desiredStyle: "",
      bodyZone: "Antebraț",
      approxSize: "Tatuaje mici (1–6 cm)",
      projectDescription: "Doresc o programare flexibilă, fără preferință de stil.",
      preferredDate: "oricand",
    });
    expect(roResult.success).toBe(true);
    if (roResult.success) {
      expect(roResult.data.desiredStyle).toBe("");
      expect(roResult.data.preferredDate).toBe("Oricând");
    }

    const enResult = bookingSubmissionSchema.safeParse({
      fullName: "Flexible Client",
      phone: "+40 722 000 111",
      email: "flex-en@example.com",
      bodyZone: "Shoulder",
      approxSize: "Medium Tattoos",
      projectDescription: "Flexible booking inquiry without a predefined style.",
      preferredDate: "Anytime",
    });
    expect(enResult.success).toBe(true);
    if (enResult.success) {
      expect(enResult.data.desiredStyle).toBe("");
      expect(enResult.data.preferredDate).toBe("Oricând");
    }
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

    const minimalOk = categorySchema.safeParse({
      name: "Lettering Minimal",
      slug: "lettering-minimal",
      coverImageUrl: "/images/demo/cat-fine-line.jpg",
      shortDescription: "Caligrafie personalizată cu linii curate.",
    });
    expect(minimalOk.success).toBe(true);
    if (minimalOk.success) {
      expect(minimalOk.data.techniquesDescription).toBe("");
      expect(minimalOk.data.processDescription).toBe("");
    }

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
