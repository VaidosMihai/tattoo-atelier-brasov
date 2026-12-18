import { ROUTE_LOADER_GIF_SRC } from "@/lib/route-loader";

export function LoadingScreenView({
  label,
  fading = false,
  testId = "route-transition-loader",
}: {
  label: string;
  fading?: boolean;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId}
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[65] flex flex-col items-center justify-center bg-black px-6 transition-opacity duration-200 ease-out ${
        fading
          ? "pointer-events-none opacity-0"
          : "pointer-events-auto opacity-100"
      }`}
    >
      <img
        src={ROUTE_LOADER_GIF_SRC}
        alt=""
        aria-hidden="true"
        width={480}
        height={270}
        decoding="async"
        className="h-auto max-h-[44vh] w-[min(360px,80vw)] select-none object-contain"
      />
      <div className="mt-4 h-[2px] w-44 overflow-hidden bg-metallic-800">
        <div className="fx-loader-shimmer h-full bg-gradient-to-r from-transparent via-[#f0a065] to-transparent" />
      </div>
      <p className="mt-4 text-[11px] uppercase tracking-[0.34em] text-metallic-300">
        {label}
      </p>
    </div>
  );
}
