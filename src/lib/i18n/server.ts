import { cookies, headers } from "next/headers";
import {
  LOCALE_COOKIE_NAME,
  type Locale,
  resolveLocale,
} from "./config";

export async function getServerLocale(): Promise<Locale> {
  try {
    const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
    const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    const acceptLanguage = headerStore.get("accept-language");
    return resolveLocale(cookieLocale, acceptLanguage);
  } catch {
    return "ro";
  }
}
