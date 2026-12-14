import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppError } from "./errors";
import {
  ADMIN_COOKIE_NAME,
  type AdminSessionPayload,
  signAdminToken,
  verifyAdminToken,
} from "./jwt";

export {
  ADMIN_COOKIE_NAME,
  type AdminSessionPayload,
  signAdminToken,
  verifyAdminToken,
};

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function setAdminSessionCookie(token: string) {
  const cookieStore = await cookies();
  const isHttpsSite =
    process.env.VERCEL === "1" ||
    (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && isHttpsSite,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new AppError(
      "Autentificare necesară pentru această acțiune.",
      401,
      "UNAUTHORIZED"
    );
  }
  return session;
}

export async function requireAdminPageSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
