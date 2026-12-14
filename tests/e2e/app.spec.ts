import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@atelier-brasov.local";
const ADMIN_PASSWORD =
  process.env.ADMIN_INITIAL_PASSWORD || "ChangeMe_BrasovTattoo2026!";

test.describe("Tattoo Atelier Brașov — Full End-to-End Verification", () => {
  test("Public journey, Lightbox, Booking (non-auto-confirm), FAQ, Contact & Accessibility", async ({
    page,
    request,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    // 1. Desktop Home check
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    // Required nav labels
    for (const label of [
      "HOME",
      "DESPRE MINE",
      "PORTOFOLIU",
      "PREȚURI",
      "AFTERCARE",
      "CONTACT",
    ]) {
      await expect(
        page.getByRole("navigation", { name: "Navigație principală" }).getByRole("link", {
          name: label,
        })
      ).toBeVisible();
    }

    await expect(page.getByRole("link", { name: /PROGRAMEAZĂ-TE/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /VEZI PORTOFOLIUL/i })).toBeVisible();
    await expect(page.getByText("Brașov").first()).toBeVisible();

    // No horizontal overflow on desktop
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(desktopOverflow).toBe(false);

    // Accessibility check on Home (critical/serious)
    const axeHome = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const severeHome = axeHome.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact || "")
    );
    expect(severeHome).toEqual([]);

    // 2. Mobile check (390x844) + Mobile Drawer
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(mobileOverflow).toBe(false);

    await page.getByRole("button", { name: "Deschide meniul" }).click();
    await expect(
      page.getByRole("navigation", { name: "Meniu mobil" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Închide meniul" }).click();

    await page.setViewportSize({ width: 1440, height: 900 });

    // 3. About Page flow
    await page.getByRole("link", { name: /AFLĂ MAI MULTE DESPRE MINE/i }).click();
    await expect(page).toHaveURL(/\/despre-mine$/);
    await expect(page.getByRole("heading", { name: /Experiență & Parcurs/i })).toBeVisible();

    // 4. Portfolio Carousel -> Gothic Style Page -> Lightbox -> Pre-filled Booking
    await page.goto("/");
    await page.locator('#portofoliu a[href="/portofoliu/gothic"]').click();
    await expect(page).toHaveURL(/\/portofoliu\/gothic$/);
    await expect(page.getByRole("heading", { name: "Gothic", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Tehnici Utilizate/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Procesul de Execuție/i })).toBeVisible();

    // Open first gallery item in Lightbox
    await page.getByRole("button", { name: /Ornamentică Gotică/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Navigate to booking with prefilled style
    await page.getByRole("link", { name: /SOLICITĂ O PROGRAMARE/i }).first().click();
    await expect(page).toHaveURL(/\/programare\?stil=gothic/);
    await expect(page.locator("#booking-style")).toHaveValue("Gothic");

    // 5. Submit Booking with reference PNG (Non-Auto-Confirm)
    await page.locator("#booking-fullName").fill("E2E Test Client");
    await page.locator("#booking-phone").fill("+40 722 123 456");
    await page.locator("#booking-email").fill("e2e-client@example.com");
    await page.locator("#booking-bodyZone").fill("Antebraț stâng");
    await page.locator("#booking-approxSize").fill("14 x 9 cm");
    await page.locator("#booking-preferredDate").fill("2027-09-15");
    await page
      .locator("#booking-description")
      .fill("Solicitare E2E pentru un tatuaj gotic ornamental pe antebraț.");

    const pngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    await page.locator("#booking-references").setInputFiles({
      name: "reference-e2e.png",
      mimeType: "image/png",
      buffer: Buffer.from(pngBase64, "base64"),
    });

    await page
      .getByRole("button", { name: /TRIMITE SOLICITAREA DE PROGRAMARE/i })
      .click();

    await expect(
      page.getByText(/Status: În așteptarea confirmării/i)
    ).toBeVisible();

    // 6. FAQ Accordion & Contact Form on Home
    await page.goto("/");
    const secondFaqBtn = page.getByRole("button", {
      name: /Cum se stabilește prețul unui tatuaj/i,
    });
    await secondFaqBtn.click();
    await expect(secondFaqBtn).toHaveAttribute("aria-expanded", "true");

    await page.locator("#contact-name").fill("E2E Contact");
    await page.locator("#contact-email").fill("contact-e2e@example.com");
    await page.locator("#contact-message").fill("Mesaj E2E de test pentru formularul de contact.");
    await page.getByRole("button", { name: /TRIMITE MESAJUL/i }).click();
    await expect(
      page.getByText(/Mesajul tău a fost trimis cu succes/i)
    ).toBeVisible();

    // 7. Unauthenticated private upload check returns 401
    const unauthUpload = await request.get(
      "/api/admin/uploads/12345678-1234-1234-1234-1234567890ab.png"
    );
    expect(unauthUpload.status()).toBe(401);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("Admin Login, Booking Inspection & Status Update, Category & Price CRUD + Cleanup", async ({
    page,
  }) => {
    page.on("dialog", (dialog) => dialog.accept());
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/admin/login");

    await page.locator("#admin-email").fill(ADMIN_EMAIL);
    await page.locator("#admin-password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /INTRĂ ÎN PANOU/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /Administrare Atelier/i })
    ).toBeVisible();

    // Inspect E2E booking, verify private reference image loads (200), update status to CONFIRMED
    await page.goto("/admin/programari");
    const e2eCard = page.locator("article", { hasText: "E2E Test Client" }).first();
    await expect(e2eCard).toBeVisible();

    const refImg = e2eCard.locator("img").first();
    const refSrc = await refImg.getAttribute("src");
    expect(refSrc).toMatch(/^\/api\/admin\/uploads\/.+\.png$/);
    const imgStatus = await page.evaluate(async (url) => {
      const r = await fetch(url!);
      return r.status;
    }, refSrc);
    expect(imgStatus).toBe(200);

    await e2eCard.locator("select").selectOption("CONFIRMED");
    await e2eCard.getByRole("button", { name: /Salvează/i }).click();
    await expect(
      page.getByText(/Solicitarea a fost actualizată/i)
    ).toBeVisible();

    // Delete E2E test booking so DB stays clean
    await e2eCard.getByRole("button", { name: /Șterge solicitarea E2E Test Client/i }).click();

    // Clean up E2E contact message
    await page.goto("/admin/mesaje");
    const e2eMsg = page.locator("article", { hasText: "E2E Contact" }).first();
    if (await e2eMsg.isVisible()) {
      await e2eMsg.locator("button").last().click();
    }

    // Create a new category & verify auto-generated slug works end-to-end, then delete it
    await page.goto("/admin/categorii");
    await page.getByPlaceholder("Ex: Neo-Traditional").fill("Dark Surrealism E2E");
    await expect(
      page.getByPlaceholder("neo-traditional", { exact: true })
    ).toHaveValue("dark-surrealism-e2e");
    const textareas = page.locator("form textarea");
    await textareas.nth(0).fill("Prezentare scurtă Dark Surrealism E2E.");
    await textareas.nth(1).fill("Tehnici avansate de contrast Dark Surrealism.");
    await textareas.nth(2).fill("Proces de execuție etapizat Dark Surrealism.");
    await page.getByRole("button", { name: /Creează Categorie/i }).click();
    await expect(
      page.getByText(/Categoria a fost adăugată/i)
    ).toBeVisible();

    await page.goto("/portofoliu/dark-surrealism-e2e");
    await expect(
      page.getByRole("heading", { name: "Dark Surrealism E2E", level: 1 })
    ).toBeVisible();

    // Cleanup test category
    await page.goto("/admin/categorii");
    await page
      .getByRole("button", { name: /Șterge categoria Dark Surrealism E2E/i })
      .click();

    // Update a pricing tier, verify live on /, then restore placeholder
    await page.goto("/admin/preturi");
    const firstPriceInput = page.locator('input[aria-label="Etichetă preț"]').first();
    const originalPrice = await firstPriceInput.inputValue();
    await firstPriceInput.fill("de la 450 RON (E2E)");
    await page.getByRole("button", { name: /Salvează Modificările/i }).first().click();
    await expect(page.getByText(/a fost actualizat/i)).toBeVisible();

    await page.goto("/");
    await expect(page.getByText("de la 450 RON (E2E)")).toBeVisible();

    await page.goto("/admin/preturi");
    await page.locator('input[aria-label="Etichetă preț"]').first().fill(originalPrice);
    await page.getByRole("button", { name: /Salvează Modificările/i }).first().click();
    await expect(page.getByText(/a fost actualizat/i)).toBeVisible();
  });
});
