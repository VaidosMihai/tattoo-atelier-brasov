export type PublicNavKey =
  | "home"
  | "about"
  | "portfolio"
  | "pricing"
  | "aftercare"
  | "contact";

export interface PublicNavRoute {
  key: PublicNavKey;
  href: string;
}

export const PUBLIC_NAV_ROUTES: readonly PublicNavRoute[] = [
  { key: "home", href: "/" },
  { key: "about", href: "/despre-mine" },
  { key: "portfolio", href: "/portofoliu" },
  { key: "pricing", href: "/preturi" },
  { key: "aftercare", href: "/aftercare" },
  { key: "contact", href: "/contact" },
];

export function isNavRouteActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function buildLegacyBookingRedirect(query: {
  marime?: string;
  stil?: string;
  ref?: string;
}): string | null {
  const params = new URLSearchParams();
  const marime = query.marime?.trim();
  const stil = query.stil?.trim();
  const ref = query.ref?.trim();

  if (marime) params.set("marime", marime);
  if (stil) params.set("stil", stil);
  if (ref) params.set("ref", ref);

  const qs = params.toString();
  return qs ? `/programare?${qs}` : null;
}
