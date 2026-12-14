import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitStore } from "@/lib/rate-limit";
import { notifyNewBooking, notifyNewContactMessage } from "@/lib/notifications";

describe("Rate Limiter & Optional Notifications", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("enforces request limits inside sliding window", () => {
    const now = 1_000_000;
    expect(checkRateLimit("booking:1.2.3.4", 2, 60_000, now).allowed).toBe(true);
    expect(checkRateLimit("booking:1.2.3.4", 2, 60_000, now + 100).allowed).toBe(true);
    const blocked = checkRateLimit("booking:1.2.3.4", 2, 60_000, now + 200);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // After window passes, allowed again
    expect(checkRateLimit("booking:1.2.3.4", 2, 60_000, now + 61_000).allowed).toBe(true);
  });

  it("gracefully skips notifications when SMTP/Resend env vars are unconfigured", async () => {
    const prevTo = process.env.NOTIFICATION_TO_EMAIL;
    delete process.env.NOTIFICATION_TO_EMAIL;

    const bRes = await notifyNewBooking({
      bookingId: "b1",
      fullName: "Test",
      phone: "0700000000",
      email: "a@b.ro",
      desiredStyle: "Gothic",
      preferredDate: "2027-01-10",
      bodyZone: "Braț",
      approxSize: "10 cm",
    });
    const cRes = await notifyNewContactMessage({
      messageId: "m1",
      fullName: "Test",
      email: "a@b.ro",
      phone: "",
      subject: "Test",
      message: "Mesaj de test.",
    });

    expect(bRes).toBe(false);
    expect(cRes).toBe(false);

    if (prevTo !== undefined) process.env.NOTIFICATION_TO_EMAIL = prevTo;
  });
});
