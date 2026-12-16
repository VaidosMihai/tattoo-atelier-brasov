type FormSubmitEnv = Record<string, string | undefined>;

export interface FormSubmitResult {
  ok: boolean;
  status?: number;
  message?: string;
}

const PLACEHOLDER_EMAIL_MARKERS = [
  "exemplu-atelier",
  "atelier-brasov.local",
  "@example.com",
  "@example.org",
  "@example.net",
  "xxx",
];

export function isPlaceholderEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@") || normalized.startsWith("[")) {
    return true;
  }
  return PLACEHOLDER_EMAIL_MARKERS.some((marker) =>
    normalized.includes(marker)
  );
}

export function resolveFormSubmitTarget(
  siteEmail?: string | null,
  env: FormSubmitEnv = process.env
): string | null {
  if ((env.FORMSUBMIT_ENABLED ?? "true").trim().toLowerCase() === "false") {
    return null;
  }

  const explicitTarget = (
    env.FORMSUBMIT_TARGET ||
    env.FORMSUBMIT_EMAIL ||
    ""
  ).trim();
  if (explicitTarget) {
    if (!explicitTarget.includes("@") || !isPlaceholderEmail(explicitTarget)) {
      return explicitTarget;
    }
  }

  const envTo = (env.NOTIFICATION_TO_EMAIL || "").trim();
  if (envTo && !isPlaceholderEmail(envTo)) {
    return envTo;
  }

  const studioEmail = (siteEmail || "").trim();
  if (studioEmail && !isPlaceholderEmail(studioEmail)) {
    return studioEmail;
  }

  return null;
}

export function buildFormSubmitAjaxUrl(target: string): string {
  return `https://formsubmit.co/ajax/${encodeURIComponent(target.trim())}`;
}

export function isLocalhostHostname(hostname: string): boolean {
  const h = hostname.trim().toLowerCase();
  return (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "::1" ||
    h === "[::1]" ||
    h === "0.0.0.0" ||
    h.endsWith(".local")
  );
}

export async function sendFormSubmitAjax(
  target: string,
  fields: Record<string, string>
): Promise<FormSubmitResult> {
  const cleanTarget = target.trim();
  if (!cleanTarget) {
    return { ok: false, message: "Missing FormSubmit target." };
  }

  try {
    const res = await fetch(buildFormSubmitAjaxUrl(cleanTarget), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _captcha: "false",
        _template: "table",
        _honey: "",
        ...fields,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = (await res.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: unknown;
    };

    const success =
      res.ok && (data.success === true || data.success === "true");

    return {
      ok: success,
      status: res.status,
      message: typeof data.message === "string" ? data.message : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "FormSubmit request failed.",
    };
  }
}
