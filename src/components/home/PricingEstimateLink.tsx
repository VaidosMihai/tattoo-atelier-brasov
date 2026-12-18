"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { MouseEvent } from "react";

export const BOOKING_SIZE_SELECT_EVENT = "bobiink:select-booking-size";

export interface BookingSizeSelectDetail {
  tierId: string;
  sizeLabel: string;
}

export function PricingEstimateLink({
  tierId,
  sizeLabel,
  ctaLabel,
}: {
  tierId: string;
  sizeLabel: string;
  ctaLabel: string;
}) {
  const href = `/programare?marime=${encodeURIComponent(tierId)}`;

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const bookingEl = document.getElementById("programare");
    if (!bookingEl) return;

    event.preventDefault();
    window.dispatchEvent(
      new CustomEvent<BookingSizeSelectDetail>(BOOKING_SIZE_SELECT_EVENT, {
        detail: { tierId, sizeLabel },
      })
    );
    window.history.replaceState(
      null,
      "",
      `/?marime=${encodeURIComponent(tierId)}#programare`
    );

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    bookingEl.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <Link
      href={href}
      data-pricing-tier-id={tierId}
      onClick={handleClick}
      className="inline-flex w-full items-center justify-center gap-2 border border-metallic-600 bg-obsidian-950 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-100 transition hover:border-metallic-200 hover:bg-metallic-50 hover:text-obsidian-950"
    >
      {ctaLabel}
      <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}
