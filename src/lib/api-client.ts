export async function apiRequest<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const res = await fetch(input, init);
    const json = (await res.json().catch(() => ({}))) as {
      error?: string;
    } & T;
    if (!res.ok) {
      return {
        ok: false,
        error: json.error || `Eroare server (HTTP ${res.status}).`,
      };
    }
    return { ok: true, data: json };
  } catch {
    return {
      ok: false,
      error: "Eroare de rețea. Verifică conexiunea și încearcă din nou.",
    };
  }
}
