import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE_NAME = "atelier_admin_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
}

function getSessionSecret(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "ADMIN_SESSION_SECRET must be configured with at least 32 characters in production."
      );
    }
    return new TextEncoder().encode(
      "dev-only-local-fallback-secret-do-not-use-in-production-32chars"
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSessionSecret());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}
