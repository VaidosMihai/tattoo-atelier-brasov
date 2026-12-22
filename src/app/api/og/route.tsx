import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getSiteSettings } from "@/lib/queries";
import { storageProvider } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PUBLIC_UPLOAD_PREFIX = "/api/uploads/public/";

async function loadAppleIconDataUri(): Promise<string | null> {
  try {
    const iconPath = path.join(process.cwd(), "src", "app", "apple-icon.png");
    const buffer = await fs.readFile(iconPath);
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

async function loadOgLogoDataUri(logoUrl?: string | null): Promise<string | null> {
  const cleanUrl = (logoUrl ?? "").trim();
  if (cleanUrl.startsWith(PUBLIC_UPLOAD_PREFIX)) {
    const filename = cleanUrl.slice(PUBLIC_UPLOAD_PREFIX.length).split("?")[0];
    if (filename && !filename.includes("/") && !filename.includes("..")) {
      try {
        const { buffer, mimeType } = await storageProvider.readImage(
          filename,
          "public"
        );
        if (mimeType === "image/jpeg" || mimeType === "image/png") {
          return `data:${mimeType};base64,${buffer.toString("base64")}`;
        }
      } catch {
        // Fall through to apple-icon.png
      }
    }
  }
  return loadAppleIconDataUri();
}

export async function GET(req: NextRequest) {
  const variant =
    req.nextUrl.searchParams.get("variant") === "review" ? "review" : "main";

  const settings = await getSiteSettings().catch(() => null);
  const logoDataUri = await loadOgLogoDataUri(settings?.logoUrl);

  const brandName = (
    settings?.logoText?.trim() ||
    settings?.studioName?.trim() ||
    "BOBIINK"
  ).slice(0, 32);
  const city = (settings?.city?.trim() || "Brașov").slice(0, 32);

  const eyebrow =
    variant === "review"
      ? `${city.toUpperCase()} • INVITAȚIE UNICĂ`
      : `${city.toUpperCase()} • TATTOO ATELIER`;
  const subtitle =
    variant === "review"
      ? "Lasă o recenzie • Link unic de invitație"
      : "Tattoo Atelier Brașov • Portofoliu & Programări";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 35%, #1c1917 0%, #0d0d10 55%, #070709 100%)",
          color: "#f4f4f5",
          fontFamily: "Georgia, serif",
          position: "relative",
          padding: 40,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 22,
            border: "1px solid #3f3f46",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 32,
            border: "1px solid rgba(240, 160, 101, 0.28)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          {logoDataUri ? (
            <div
              style={{
                width: 220,
                height: 220,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#09090b",
                border: "1px solid #52525b",
                padding: 12,
                boxShadow: "0 16px 48px rgba(0,0,0,0.65)",
              }}
            >
              <img
                src={logoDataUri}
                alt={brandName}
                width={196}
                height={196}
                style={{
                  width: 196,
                  height: 196,
                  objectFit: "contain",
                }}
              />
            </div>
          ) : (
            <div
              style={{
                width: 180,
                height: 180,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid #71717a",
                background: "#09090b",
                fontSize: 84,
                fontWeight: 700,
                color: "#f4f4f5",
              }}
            >
              {brandName.slice(0, 1).toUpperCase()}
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                fontSize: 16,
                letterSpacing: "0.36em",
                color: "#f0a065",
                fontFamily: "sans-serif",
                fontWeight: 600,
              }}
            >
              {eyebrow}
            </div>
            <div
              style={{
                fontSize: 54,
                letterSpacing: "0.18em",
                color: "#f4f4f5",
                fontWeight: 700,
              }}
            >
              {brandName.toUpperCase()}
            </div>
            <div
              style={{
                fontSize: 22,
                color: "#d4d4d8",
                letterSpacing: "0.06em",
                marginTop: 4,
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    }
  );
}
