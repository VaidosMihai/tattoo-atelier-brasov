import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildFormSubmitAjaxUrl,
  isLocalhostHostname,
  isPlaceholderEmail,
  resolveFormSubmitTarget,
  sendFormSubmitAjax,
} from "@/lib/formsubmit";

describe("FormSubmit Integration Helper", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("identifies placeholder and invalid email addresses", () => {
    expect(isPlaceholderEmail("")).toBe(true);
    expect(isPlaceholderEmail("not-an-email")).toBe(true);
    expect(isPlaceholderEmail("[editabil]")).toBe(true);
    expect(isPlaceholderEmail("contact@exemplu-atelier.ro")).toBe(true);
    expect(isPlaceholderEmail("admin@atelier-brasov.local")).toBe(true);
    expect(isPlaceholderEmail("client@example.com")).toBe(true);
    expect(isPlaceholderEmail("bobiink.studio@gmail.com")).toBe(false);
  });

  it("resolves target in priority order and supports masked tokens", () => {
    expect(
      resolveFormSubmitTarget("studio@gmail.com", {
        FORMSUBMIT_ENABLED: "false",
        FORMSUBMIT_TARGET: "real@gmail.com",
      })
    ).toBeNull();

    expect(
      resolveFormSubmitTarget("studio@gmail.com", {
        FORMSUBMIT_TARGET: "a1b2c3d4e5f6g7h8",
        NOTIFICATION_TO_EMAIL: "other@gmail.com",
      })
    ).toBe("a1b2c3d4e5f6g7h8");

    expect(
      resolveFormSubmitTarget("studio@gmail.com", {
        FORMSUBMIT_TARGET: "contact@exemplu-atelier.ro",
        NOTIFICATION_TO_EMAIL: "notify@gmail.com",
      })
    ).toBe("notify@gmail.com");

    expect(resolveFormSubmitTarget("studio@gmail.com", {})).toBe(
      "studio@gmail.com"
    );

    expect(
      resolveFormSubmitTarget("contact@exemplu-atelier.ro", {})
    ).toBeNull();
  });

  it("detects localhost hostnames safely so local E2E skips external calls", () => {
    expect(isLocalhostHostname("localhost")).toBe(true);
    expect(isLocalhostHostname("127.0.0.1")).toBe(true);
    expect(isLocalhostHostname("::1")).toBe(true);
    expect(isLocalhostHostname("atelier.local")).toBe(true);
    expect(isLocalhostHostname("tattoo-atelier-brasov.vercel.app")).toBe(
      false
    );
  });

  it("builds AJAX URL and sends expected FormSubmit JSON payload", async () => {
    expect(buildFormSubmitAjaxUrl("studio@gmail.com")).toBe(
      "https://formsubmit.co/ajax/studio%40gmail.com"
    );

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: "true",
          message: "The form was submitted successfully.",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await sendFormSubmitAjax("studio@gmail.com", {
      Nume: "Alex Popescu",
      Email: "alex@domain.ro",
      Mesaj: "Doresc detalii pentru o programare.",
      _replyto: "alex@domain.ro",
      _subject: "Mesaj nou de contact",
    });

    expect(res.ok).toBe(true);
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://formsubmit.co/ajax/studio%40gmail.com");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      "Content-Type": "application/json",
      Accept: "application/json",
    });
    const body = JSON.parse(String(init.body));
    expect(body._captcha).toBe("false");
    expect(body._template).toBe("table");
    expect(body._honey).toBe("");
    expect(body._replyto).toBe("alex@domain.ro");
    expect(body.Nume).toBe("Alex Popescu");
  });

  it("fails gracefully without throwing when FormSubmit errors or rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    const netFail = await sendFormSubmitAjax("studio@gmail.com", {
      Nume: "Test",
    });
    expect(netFail.ok).toBe(false);
    expect(netFail.message).toContain("Offline");

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: "false",
            message: "Needs activation",
          }),
          { status: 400 }
        )
      )
    );
    const apiFail = await sendFormSubmitAjax("studio@gmail.com", {
      Nume: "Test",
    });
    expect(apiFail.ok).toBe(false);
    expect(apiFail.status).toBe(400);
    expect(apiFail.message).toBe("Needs activation");
  });
});
