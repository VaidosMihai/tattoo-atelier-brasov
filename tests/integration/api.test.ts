import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { resetRateLimitStore } from "@/lib/rate-limit";
import { POST as postBooking } from "@/app/api/bookings/route";
import { POST as postAdminAftercare } from "@/app/api/admin/aftercare/route";
import { GET as getAdminBookings } from "@/app/api/admin/bookings/route";
import { GET as getAdminSettings } from "@/app/api/admin/settings/route";
import { POST as postAdminTranslate } from "@/app/api/admin/translate/route";
import { GET as getPrivateUpload } from "@/app/api/admin/uploads/[filename]/route";

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => undefined,
    delete: () => undefined,
  }),
}));

describe("API Route Integration Tests", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("forces PENDING_REVIEW even if client submits status=CONFIRMED", async () => {
    const form = new FormData();
    form.set("fullName", "Integration Test Client");
    form.set("phone", "+40 722 999 888");
    form.set("email", "integration@example.com");
    form.set("desiredStyle", "Gothic");
    form.set("bodyZone", "Antebraț");
    form.set("approxSize", "15 cm");
    form.set(
      "projectDescription",
      "Proiect test pentru verificarea stării inițiale PENDING_REVIEW."
    );
    form.set("preferredDate", "2027-08-20");
    form.set("status", "CONFIRMED");

    // Minimal valid 1x1 PNG bytes
    const pngBytes = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64"
    );
    const file = new File([pngBytes], "ref.png", { type: "image/png" });
    form.append("referenceImages", file);

    const req = new NextRequest("http://localhost:3010/api/bookings", {
      method: "POST",
      body: form,
    });

    const res = await postBooking(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.status).toBe("PENDING_REVIEW");
    expect(json.message).toContain("în așteptarea confirmării");

    const record = await prisma.bookingRequest.findUnique({
      where: { id: json.id },
    });
    expect(record?.status).toBe("PENDING_REVIEW");
    const imgs = JSON.parse(record?.referenceImages || "[]") as string[];
    expect(imgs.length).toBe(1);

    // Cleanup test booking and uploaded private file
    if (record) {
      const { storageProvider } = await import("@/lib/storage");
      for (const fname of imgs) {
        await storageProvider.deleteImage(fname, "private");
      }
      await prisma.bookingRequest.delete({ where: { id: record.id } });
    }
  });

  it("returns 401 for unauthenticated admin endpoints and private uploads", async () => {
    const resBookings = await getAdminBookings();
    expect(resBookings.status).toBe(401);

    const resSettings = await getAdminSettings();
    expect(resSettings.status).toBe(401);

    const reqTranslate = new NextRequest(
      "http://localhost:3010/api/admin/translate",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { titleEn: "Test" } }),
      }
    );
    const resTranslate = await postAdminTranslate(reqTranslate);
    expect(resTranslate.status).toBe(401);

    const reqAftercare = new NextRequest(
      "http://localhost:3010/api/admin/aftercare",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }
    );
    const resAftercare = await postAdminAftercare(reqAftercare);
    expect(resAftercare.status).toBe(401);

    const reqUpload = new NextRequest(
      "http://localhost:3010/api/admin/uploads/12345678-1234-1234-1234-1234567890ab.png"
    );
    const resUpload = await getPrivateUpload(reqUpload, {
      params: Promise.resolve({
        filename: "12345678-1234-1234-1234-1234567890ab.png",
      }),
    });
    expect(resUpload.status).toBe(401);
  });
});
