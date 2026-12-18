import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function BackButton({
  href,
  label,
  className = "",
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2.5 border border-[#d97b3e]/70 bg-[#c86b32]/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#f0a065] shadow-[0_0_20px_-10px_rgba(217,123,62,0.5)] transition hover:border-[#e89860] hover:bg-[#c86b32]/25 hover:text-[#ffd0a8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e89860] ${className}`}
    >
      <ArrowLeft
        className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
      <span>{label}</span>
    </Link>
  );
}
