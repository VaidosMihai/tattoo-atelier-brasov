import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signAdminToken,
  verifyAdminToken,
  verifyPassword,
} from "@/lib/auth";

describe("Admin Auth & Session JWT", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("TattooSecret2026!");
    expect(hash).not.toBe("TattooSecret2026!");
    expect(await verifyPassword("TattooSecret2026!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("signs and verifies JWT admin tokens and rejects tampered tokens", async () => {
    const token = await signAdminToken({
      sub: "admin-1",
      email: "admin@atelier-brasov.local",
      name: "Admin",
    });
    const decoded = await verifyAdminToken(token);
    expect(decoded).toEqual({
      sub: "admin-1",
      email: "admin@atelier-brasov.local",
      name: "Admin",
    });

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifyAdminToken(tampered)).toBeNull();
  });
});
