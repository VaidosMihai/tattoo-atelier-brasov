import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import { ClientReviewInviteForm } from "@/components/reviews/ClientReviewInviteForm";
import { BackButton } from "@/components/ui/BackButton";
import { prisma } from "@/lib/db";
import { localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerLocale } from "@/lib/i18n/server";
import { getSiteSettings } from "@/lib/queries";
import {
  getReviewInviteStatus,
  REVIEW_TOKEN_REGEX,
} from "@/lib/validation/review-invite";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lasă o recenzie",
  robots: { index: false, follow: false },
};

export default async function ClientReviewInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const [{ token }, locale, settings] = await Promise.all([
    params,
    getServerLocale(),
    getSiteSettings(),
  ]);
  const dict = getDictionary(locale);
  const isEn = locale === "en";
  const studioName = localize(settings.studioName, settings.studioNameEn, locale);

  const invite = REVIEW_TOKEN_REGEX.test(token)
    ? await prisma.reviewInvite.findUnique({ where: { token } })
    : null;

  const status = invite ? getReviewInviteStatus(invite) : null;

  return (
    <section className="bg-obsidian-950 py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <BackButton href="/" label={dict.nav.backHome} className="mb-8" />

        <div className="mb-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
            {studioName} • {isEn ? "Private Review Link" : "Link Unic de Recenzie"}
          </p>
          <h1 className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
            {isEn ? "Share Your Experience" : "Lasă o Recenzie"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-metallic-400">
            {isEn
              ? "This unique invitation link can be used once to share your review and attach photos of your tattoo."
              : "Acest link unic poate fi folosit o singură dată pentru a lăsa părerea ta și a atașa fotografii cu tatuajul realizat."}
          </p>
        </div>

        {!invite && (
          <div className="metallic-surface mx-auto max-w-xl p-8 text-center sm:p-10">
            <ShieldAlert
              className="mx-auto h-11 w-11 text-amber-400"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-2xl text-metallic-50">
              {isEn ? "Invalid review link" : "Link invalid"}
            </h2>
            <p className="mt-2 text-sm text-metallic-300">
              {isEn
                ? "This invitation link does not exist or has been revoked."
                : "Acest link unic nu există sau a fost revocat."}
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center border border-metallic-300 bg-metallic-50 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
            >
              {dict.nav.backHome}
            </Link>
          </div>
        )}

        {invite && status === "used" && (
          <div
            data-testid="review-invite-used"
            className="metallic-surface mx-auto max-w-xl p-8 text-center sm:p-10"
          >
            <CheckCircle2
              className="mx-auto h-11 w-11 text-emerald-400"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-2xl text-metallic-50">
              {isEn
                ? "This link has already been used"
                : "Acest link a fost deja folosit"}
            </h2>
            <p className="mt-2 text-sm text-metallic-300">
              {isEn
                ? "Thank you! A review has already been submitted through this unique invitation link."
                : "Îți mulțumim! O recenzie a fost deja trimisă prin acest link unic."}
            </p>
            <Link
              href="/#recenzii"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center border border-metallic-300 bg-metallic-50 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
            >
              {isEn ? "View reviews" : "Vezi recenziile"}
            </Link>
          </div>
        )}

        {invite && status === "expired" && (
          <div
            data-testid="review-invite-expired"
            className="metallic-surface mx-auto max-w-xl p-8 text-center sm:p-10"
          >
            <Clock
              className="mx-auto h-11 w-11 text-amber-400"
              aria-hidden="true"
            />
            <h2 className="mt-4 font-display text-2xl text-metallic-50">
              {isEn ? "This link has expired" : "Acest link a expirat"}
            </h2>
            <p className="mt-2 text-sm text-metallic-300">
              {isEn
                ? "Please reach out to the studio if you would like a fresh invitation link."
                : "Contactează studioul dacă dorești un nou link unic pentru recenzie."}
            </p>
            <Link
              href="/#contact"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center border border-metallic-300 bg-metallic-50 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
            >
              {isEn ? "Contact studio" : "Contactează studioul"}
            </Link>
          </div>
        )}

        {invite && status === "active" && (
          <ClientReviewInviteForm
            token={invite.token}
            locale={locale}
            initialClientName={invite.clientName}
            initialStyleLabel={invite.styleLabel}
            studioName={studioName}
          />
        )}
      </div>
    </section>
  );
}
