import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@atelier-brasov.local";
const ADMIN_PASSWORD =
  process.env.ADMIN_INITIAL_PASSWORD || "ChangeMe_BrasovTattoo2026!";

test.describe("Tattoo Atelier Brașov — Bilingual & Full E2E Verification", () => {
  test("Romanian browser auto-detect: Public journey, Lightbox, Booking (non-auto-confirm), FAQ, Contact & Accessibility", async ({
    browser,
    request,
  }) => {
    const context = await browser.newContext({ locale: "ro-RO" });
    const page = await context.newPage();

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "ro");
    await expect(
      page.getByRole("region", { name: "Bară administrare rapidă" })
    ).toBeHidden();
    // Unauthenticated visitors must not see dev/preview floating docks
    await expect(page.getByTestId("font-style-trigger")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /FX/i })).toHaveCount(0);

    const desktopScrollHeight = await page.evaluate(
      () => document.body.scrollHeight
    );
    console.log(`[HEIGHT] Desktop 1440x900 /: ${desktopScrollHeight}px`);

    const mainNav = page.getByRole("navigation", {
      name: "Navigație principală",
    });
    const expectedNav: Array<[string, string]> = [
      ["HOME", "/"],
      ["DESPRE MINE", "/despre-mine"],
      ["PORTOFOLIU", "/portofoliu"],
      ["PREȚURI", "/preturi"],
      ["AFTERCARE", "/aftercare"],
      ["CONTACT", "/contact"],
    ];
    for (const [label, href] of expectedNav) {
      const link = mainNav.getByRole("link", { name: label });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", href);
    }
    await expect(mainNav.getByRole("link", { name: "HOME" })).toHaveAttribute(
      "aria-current",
      "page"
    );

    await expect(
      page.getByRole("link", { name: /PROGRAMEAZĂ-TE/i }).first()
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /VEZI PORTOFOLIUL/i })
    ).toBeVisible();
    await expect(page.getByText("Brașov").first()).toBeVisible();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(desktopOverflow).toBe(false);

    for (const width of [1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const headerStats = await page.evaluate(() => {
        const overflow =
          document.documentElement.scrollWidth > window.innerWidth + 1;
        const wrappedTexts: string[] = [];
        const items = document.querySelectorAll(
          "header nav a, header > div > div a, header > div > div button"
        );
        for (const el of items) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node) {
            if (node.textContent && node.textContent.trim().length > 0) {
              const range = document.createRange();
              range.selectNodeContents(node);
              const rects = range.getClientRects();
              if (rects.length > 1) {
                wrappedTexts.push(node.textContent.trim());
              }
            }
            node = walker.nextNode();
          }
        }
        return { overflow, wrappedTexts };
      });
      expect(headerStats.overflow).toBe(false);
      expect(headerStats.wrappedTexts).toEqual([]);
    }

    const axeHome = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const severeHome = axeHome.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact || "")
    );
    expect(severeHome).toEqual([]);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(mobileOverflow).toBe(false);
    const mobileScrollHeight = await page.evaluate(
      () => document.body.scrollHeight
    );
    console.log(`[HEIGHT] Mobile 390x844 /: ${mobileScrollHeight}px`);

    await page.getByRole("button", { name: "Deschide meniul" }).click();
    await expect(
      page.getByRole("navigation", { name: "Meniu mobil" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Închide meniul" }).click();

    await page.setViewportSize({ width: 1440, height: 900 });

    await page.getByRole("link", { name: /AFLĂ MAI MULTE DESPRE MINE/i }).click();
    await expect(page).toHaveURL(/\/despre-mine$/);
    await expect(
      page.getByRole("heading", { name: /Experiență & Parcurs/i })
    ).toBeVisible();

    await page.goto("/");
    const carouselCounter = page.getByTestId("carousel-counter");
    await expect(carouselCounter).toBeVisible();
    await expect(carouselCounter).toContainText(/01\s*\/\s*\d+/);
    const trackMetrics = await page
      .getByTestId("portfolio-carousel-track")
      .evaluate((el) => ({
        width: el.getBoundingClientRect().width,
        vw: window.innerWidth,
        docOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      }));
    expect(trackMetrics.width).toBeGreaterThanOrEqual(trackMetrics.vw - 2);
    expect(trackMetrics.docOverflow).toBe(false);
    await expect(page.getByTestId("carousel-nav-prev")).toBeVisible();
    await expect(page.getByTestId("carousel-nav-next")).toBeVisible();
    await page
      .getByRole("button", { name: "Derulează categoriile la dreapta" })
      .click();
    await expect(carouselCounter).toContainText(/02\s*\/\s*\d+/);
    const gothicPill = page.locator(
      '#portofoliu button[data-style-slug="gothic"]'
    );
    await gothicPill.click();
    const activePillStyles = await gothicPill.evaluate((el) => {
      const st = getComputedStyle(el);
      return { bg: st.backgroundColor, color: st.color };
    });
    expect(activePillStyles.bg).not.toBe("rgba(0, 0, 0, 0)");
    expect(activePillStyles.bg).not.toBe(activePillStyles.color);
    await page.locator('#portofoliu a[href="/portofoliu/gothic"]').first().click();
    await expect(page).toHaveURL(/\/portofoliu\/gothic$/);
    await expect(
      page.getByRole("heading", { name: "Gothic", level: 1 })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Înapoi la toate categoriile/i })
    ).toBeVisible();
    const axeGothic = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axeGothic.violations.filter((v) =>
        ["critical", "serious"].includes(v.impact || "")
      )
    ).toEqual([]);
    await expect(
      page.getByRole("heading", {
        name: /Tehnici Utilizate|Procesul de Execuție/i,
      })
    ).toHaveCount(0);

    await page.getByRole("button", { name: /Ornamentică Gotică/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page
      .getByRole("link", { name: /SOLICITĂ O PROGRAMARE/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/programare\?stil=gothic/);
    await expect(page.locator("#booking-style")).toHaveValue("Gothic");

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

    await page.goto("/");
    await page
      .locator("#preturi a", { hasText: "Tatuaje medii" })
      .click();
    await expect(page).toHaveURL(/\/programare\?marime=/);
    await expect(page.locator("#booking-approxSize")).toHaveValue(
      /Tatuaje medii/i
    );
    await expect(
      page
        .getByRole("group", { name: "Selectare rapidă dimensiune" })
        .getByRole("button", { name: /Tatuaje medii/i })
    ).toHaveAttribute("aria-pressed", "true");

    await expect(page.locator("#booking-style")).toHaveValue("");
    expect(await page.locator("#booking-style").getAttribute("required")).toBeNull();

    const anytimeCheckbox = page.locator("#booking-preferredDate-anytime");
    const dateInput = page.locator("#booking-preferredDate");
    await anytimeCheckbox.check();
    await expect(dateInput).toBeDisabled();
    await anytimeCheckbox.uncheck();
    await expect(dateInput).toBeEnabled();

    await page.goto("/portofoliu");
    await expect(page.getByTestId("portfolio-carousel-track")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: /Toate Lucrările din Portofoliu/i, level: 1 })
    ).toBeVisible();

    await page.goto("/contact");
    await expect(
      page
        .getByRole("navigation", { name: "Navigație principală" })
        .getByRole("link", { name: "CONTACT" })
    ).toHaveAttribute("aria-current", "page");
    const firstFaqBtn = page.getByRole("button", {
      name: /Cum pot face o programare/i,
    });
    await expect(firstFaqBtn).toHaveAttribute("aria-expanded", "false");
    const secondFaqBtn = page.getByRole("button", {
      name: /Cum se stabilește prețul unui tatuaj/i,
    });
    await expect(secondFaqBtn).toHaveAttribute("aria-expanded", "false");
    await secondFaqBtn.click();
    await expect(secondFaqBtn).toHaveAttribute("aria-expanded", "true");

    const axeContact = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axeContact.violations.filter((v) =>
        ["critical", "serious"].includes(v.impact || "")
      )
    ).toEqual([]);

    await page.locator("#contact-name").fill("E2E Contact");
    await page.locator("#contact-email").fill("contact-e2e@example.com");
    await page
      .locator("#contact-message")
      .fill("Mesaj E2E de test pentru formularul de contact.");
    await page.getByRole("button", { name: /TRIMITE MESAJUL/i }).click();
    await expect(
      page.getByText(/Mesajul tău a fost trimis cu succes/i)
    ).toBeVisible();

    await page.goto("/preturi");
    await page
      .locator("#preturi .metallic-surface", { hasText: "Tatuaje mici" })
      .getByRole("link", { name: /SOLICITĂ O ESTIMARE/i })
      .click();
    await expect(page).toHaveURL(/\/programare\?marime=/);
    await expect(page.locator("#booking-approxSize")).toHaveValue(
      /Tatuaje mici/i
    );

    await page.goto("/");
    await page
      .getByRole("link", { name: /VEZI GHIDUL COMPLET DE ÎNGRIJIRE/i })
      .click();
    await expect(page).toHaveURL(/\/aftercare$/);
    await expect(
      page.getByRole("heading", { name: "Îngrijirea Tatuajului", level: 1 })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Înapoi la pagina principală/i })
    ).toBeVisible();
    await page.getByRole("link", { name: /Înapoi la pagina principală/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await page
      .getByRole("navigation", { name: "Navigație principală" })
      .getByRole("link", { name: "AFTERCARE" })
      .click();
    await expect(page).toHaveURL(/\/aftercare$/);

    const loaderGif = await request.get("/images/loadinganimation.gif");
    expect(loaderGif.status()).toBe(200);
    expect(loaderGif.headers()["content-type"]).toContain("image/gif");
    await expect(page.getByTestId("route-transition-loader")).toBeHidden();

    // OG logo preview cards must return crisp PNGs under WhatsApp's 300 KB limit
    for (const ogPath of ["/api/og", "/api/og?variant=review"]) {
      const ogRes = await request.get(ogPath);
      expect(ogRes.status()).toBe(200);
      expect(ogRes.headers()["content-type"]).toContain("image/png");
      const ogBuf = await ogRes.body();
      expect(ogBuf.length).toBeGreaterThan(1000);
      expect(ogBuf.length).toBeLessThan(300_000);
    }

    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/api\/og$/
    );

    const unauthUpload = await request.get(
      "/api/admin/uploads/12345678-1234-1234-1234-1234567890ab.png"
    );
    expect(unauthUpload.status()).toBe(401);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    await context.close();
  });

  test("English browser auto-detect & top RO/EN header switcher persistence", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    // First load automatically detects English from browser Accept-Language
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    for (const label of [
      "HOME",
      "ABOUT",
      "PORTFOLIO",
      "PRICING",
      "AFTERCARE",
      "CONTACT",
    ]) {
      await expect(
        page
          .getByRole("navigation", { name: "Main navigation" })
          .getByRole("link", { name: label })
      ).toBeVisible();
    }
    await expect(page.getByRole("link", { name: /BOOK NOW/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /VIEW PORTFOLIO/i })).toBeVisible();
    await expect(
      page.locator("#preturi").getByText("Small Tattoos")
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /VIEW FULL AFTERCARE GUIDE/i })
    ).toBeVisible();

    const axeEn = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(
      axeEn.violations.filter((v) =>
        ["critical", "serious"].includes(v.impact || "")
      )
    ).toEqual([]);

    await page.goto("/contact");
    await expect(
      page.getByRole("heading", { name: /FAQ & Helpful Info/i })
    ).toBeVisible();
    await page.goto("/");

    // Switch to RO using the visible top language switcher & verify persistence after reload
    const switcher = page.getByRole("group", { name: /Select language/i }).first();
    await switcher.getByRole("button", { name: "RO" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ro");
    await expect(
      page.getByRole("region", { name: "Bară administrare rapidă" })
    ).toBeHidden();
    await expect(
      page
        .getByRole("navigation", { name: "Navigație principală" })
        .getByRole("link", { name: "DESPRE MINE" })
    ).toBeVisible();

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ro");
    await expect(
      page.getByRole("region", { name: "Bară administrare rapidă" })
    ).toBeHidden();
    await expect(
      page.getByRole("link", { name: /VEZI PORTOFOLIUL/i })
    ).toBeVisible();

    // Switch back to EN & verify persistence across /despre-mine and /portofoliu/gothic
    await page
      .getByRole("group", { name: /Selectează limba/i })
      .first()
      .getByRole("button", { name: "EN" })
      .click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.goto("/despre-mine");
    await expect(
      page.getByRole("heading", { name: /Experience & Journey/i })
    ).toBeVisible();

    await page.goto("/portofoliu/gothic");
    await expect(
      page.getByRole("heading", { name: /Completed Works/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Techniques Used|Execution Process/i,
      })
    ).toHaveCount(0);

    await context.close();
  });

  test("Admin Login, Booking Inspection & Status Update, Category & Price CRUD + Cleanup", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "ro-RO" });
    const page = await context.newPage();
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

    await page.goto("/admin/programari");
    await expect(page.getByTestId("email-diagnostics-bar")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Trimite e-mail de test \/ Activare/i })
    ).toBeVisible();
    const e2eCard = page
      .locator("article", { hasText: "E2E Test Client" })
      .first();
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

    await e2eCard
      .getByRole("button", { name: /Șterge solicitarea E2E Test Client/i })
      .click();

    await page.goto("/admin/mesaje");
    const e2eMsg = page.locator("article", { hasText: "E2E Contact" }).first();
    if (await e2eMsg.isVisible()) {
      await e2eMsg
        .getByRole("button", { name: /Șterge mesajul de la E2E Contact/i })
        .click();
    }

    await page.goto("/admin/categorii");
    await page
      .getByPlaceholder("Ex: Neo-Traditional")
      .fill("Dark Surrealism E2E");
    await expect(
      page.getByPlaceholder("neo-traditional", { exact: true })
    ).toHaveValue("dark-surrealism-e2e");
    const textareas = page.locator("form textarea");
    await textareas.nth(0).fill("Prezentare scurtă Dark Surrealism E2E.");
    await page.getByRole("button", { name: /Creează Categorie/i }).click();
    await expect(
      page.getByText(/Categoria a fost adăugată/i)
    ).toBeVisible();

    await page.goto("/portofoliu/dark-surrealism-e2e");
    await expect(
      page.getByRole("heading", { name: "Dark Surrealism E2E", level: 1 })
    ).toBeVisible();

    await page.goto("/admin/categorii");
    const firstCatEditBtn = page
      .locator('button[aria-label^="Editează categoria "]')
      .first();
    await firstCatEditBtn.click();
    await expect(
      page.locator('input[aria-label^="Editare slug categorie "]').first()
    ).toBeVisible();
    await page.getByRole("button", { name: "Anulează" }).click();

    await page
      .getByRole("button", { name: /Șterge categoria Dark Surrealism E2E/i })
      .click();

    await page.goto("/admin/portofoliu");
    const firstWorkEditBtn = page
      .locator('button[aria-label^="Editează lucrarea "]')
      .first();
    await firstWorkEditBtn.click();
    const editTitleInput = page
      .locator('input[aria-label^="Editare titlu RO "]')
      .first();
    const editDescInput = page
      .locator('textarea[aria-label^="Editare descriere RO "]')
      .first();
    const originalWorkTitle = await editTitleInput.inputValue();
    const originalWorkDesc = await editDescInput.inputValue();
    await editTitleInput.fill(`${originalWorkTitle} (Editat E2E)`);
    await editDescInput.fill(`${originalWorkDesc} — actualizat E2E.`);
    await page
      .getByRole("button", { name: /Salvează Modificările/i })
      .first()
      .click();
    await expect(page.getByText(/a fost actualizată/i)).toBeVisible();

    await page.goto("/portofoliu");
    await expect(
      page.getByText(`${originalWorkTitle} (Editat E2E)`).first()
    ).toBeVisible();

    await page.goto("/admin/portofoliu");
    await page
      .getByRole("button", {
        name: `Editează lucrarea ${originalWorkTitle} (Editat E2E)`,
      })
      .click();
    await page
      .locator('input[aria-label^="Editare titlu RO "]')
      .first()
      .fill(originalWorkTitle);
    await page
      .locator('textarea[aria-label^="Editare descriere RO "]')
      .first()
      .fill(originalWorkDesc);
    await page
      .getByRole("button", { name: /Salvează Modificările/i })
      .first()
      .click();
    await expect(page.getByText(/a fost actualizată/i)).toBeVisible();

    await page.goto("/admin/preturi");
    const firstPriceInput = page
      .locator('input[aria-label="Etichetă preț (RO)"]')
      .first();
    const originalPrice = await firstPriceInput.inputValue();
    await firstPriceInput.fill("de la 450 RON (E2E)");
    await page
      .getByRole("button", { name: /Salvează Modificările/i })
      .first()
      .click();
    await expect(page.getByText(/a fost actualizat/i)).toBeVisible();

    await page.goto("/");
    await expect(
      page.getByRole("region", { name: "Bară administrare rapidă" })
    ).toBeVisible();
    await expect(page.getByText("de la 450 RON (E2E)")).toBeVisible();

    // Logged-in Admins still have access to FontStyleSwitcher & MotionPreviewDock
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId("font-style-trigger").click();
    const fontMenu = page.getByTestId("font-style-menu");
    await expect(fontMenu).toBeVisible();
    const fontOptions = fontMenu.getByRole("menuitemradio");
    await expect(fontOptions).toHaveCount(20);
    const fontMenuMetrics = await fontMenu.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        vw: window.innerWidth,
        vh: window.innerHeight,
      };
    });
    expect(fontMenuMetrics.top).toBeGreaterThanOrEqual(0);
    expect(fontMenuMetrics.bottom).toBeLessThanOrEqual(fontMenuMetrics.vh);
    expect(fontMenuMetrics.left).toBeGreaterThanOrEqual(0);
    expect(fontMenuMetrics.right).toBeLessThanOrEqual(fontMenuMetrics.vw);
    await fontMenu.getByRole("button", { name: "Gothic", exact: true }).click();
    await expect(fontOptions).toHaveCount(5);
    await fontMenu.getByRole("button", { name: "Toate", exact: true }).click();
    await expect(fontOptions).toHaveCount(20);
    await fontMenu
      .getByRole("menuitemradio", { name: /12 · Imperial Roman Classic/i })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-font-style",
      "cinzel"
    );
    await expect(fontMenu).toBeHidden();
    await page.getByTestId("font-style-trigger").click();
    await expect(fontMenu).toBeVisible();
    await fontMenu
      .getByRole("menuitemradio", { name: /01 · Dark Pirate Gothic/i })
      .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-font-style",
      "pirata"
    );
    await expect(fontMenu).toBeHidden();
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto("/admin/preturi");
    await page
      .locator('input[aria-label="Etichetă preț (RO)"]')
      .first()
      .fill(originalPrice);
    await page
      .getByRole("button", { name: /Salvează Modificările/i })
      .first()
      .click();
    await expect(page.getByText(/a fost actualizat/i)).toBeVisible();

    // Unique single-use review invite flow: generate -> submit with photo -> verify single-use lock -> cleanup
    await page.goto("/admin/recenzii");
    await page
      .getByLabel("Nume client pentru link unic")
      .fill("Client Invitat E2E");
    await page
      .getByLabel("Stil tatuaj pentru link unic")
      .fill("Gothic");
    await page.getByRole("button", { name: /Generează link unic/i }).click();
    const generatedInviteBox = page.getByTestId("generated-review-invite");
    await expect(generatedInviteBox).toBeVisible();
    const inviteFullUrl = await generatedInviteBox
      .getByLabel("Link unic generat")
      .inputValue();
    expect(inviteFullUrl).toContain("/recenzie/");

    const clientContext = await browser.newContext({ locale: "ro-RO" });
    const clientPage = await clientContext.newPage();
    await clientPage.goto(inviteFullUrl);
    await expect(
      clientPage.locator('meta[property="og:image"]')
    ).toHaveAttribute("content", /\/api\/og\?variant=review$/);
    await expect(
      clientPage.getByRole("heading", { name: /Lasă o Recenzie/i, level: 1 })
    ).toBeVisible();
    await expect(clientPage.locator("#invite-clientName")).toHaveValue(
      "Client Invitat E2E"
    );
    await clientPage.locator("#invite-content").fill(
      "Experiență foarte faină la tatuaj, totul steril și super atent lucrat!"
    );
    const reviewPngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    await clientPage.locator("#invite-photos").setInputFiles({
      name: "tattoo-review-e2e.png",
      mimeType: "image/png",
      buffer: Buffer.from(reviewPngBase64, "base64"),
    });
    await clientPage.getByRole("button", { name: /Trimite Recenzia/i }).click();
    await expect(
      clientPage.getByRole("heading", { name: /Mulțumim pentru recenzie/i })
    ).toBeVisible();

    // Reload same unique link -> must be locked as already used
    await clientPage.reload();
    await expect(clientPage.getByTestId("review-invite-used")).toBeVisible();

    // Verify review published on homepage
    await clientPage.goto("/");
    await expect(
      clientPage.locator("#recenzii").getByText("Client Invitat E2E")
    ).toBeVisible();
    await clientContext.close();

    // Admin cleanup of E2E review and E2E invite
    await page.goto("/admin/recenzii");
    await page
      .getByRole("button", { name: "Șterge link-ul pentru Client Invitat E2E" })
      .click();
    await page
      .getByRole("button", { name: "Șterge recenzia Client Invitat E2E" })
      .click();
    await expect(
      page.getByText("Client Invitat E2E")
    ).toHaveCount(0);

    await context.close();
  });

  test("Mobile & short-viewport regression: Pricing, Aftercare & all scroll sections remain visible with zero black voids", async ({
    browser,
  }) => {
    for (const vp of [
      { width: 360, height: 560 },
      { width: 667, height: 375 },
    ]) {
      const context = await browser.newContext({
        viewport: vp,
        locale: "ro-RO",
      });
      const page = await context.newPage();

      // 1. Standalone /preturi, /aftercare, and /contact must be immediately visible at opacity 1 with no horizontal overflow
      for (const route of ["/preturi", "/aftercare", "/contact"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await page.waitForTimeout(300);
        const routeCheck = await page.evaluate(() => {
          const overflow =
            document.documentElement.scrollWidth > window.innerWidth + 1;
          const sec = document.querySelector("section");
          if (!sec) return { overflow, hiddenOpacity: "missing-section" };
          const wrappers = Array.from(
            sec.querySelectorAll<HTMLElement>("[style*='opacity']")
          );
          const stuck = wrappers.find(
            (el) => parseFloat(getComputedStyle(el).opacity) < 0.9
          );
          return {
            overflow,
            hiddenOpacity: stuck ? getComputedStyle(stuck).opacity : null,
          };
        });
        expect(routeCheck.overflow).toBe(false);
        expect(routeCheck.hiddenOpacity).toBeNull();
      }

      // 2. Step-by-step scroll through / must reveal every section wrapper once in view
      await page.goto("/", { waitUntil: "networkidle" });
      const docHeight = await page.evaluate(
        () => document.body.scrollHeight
      );
      for (let y = 0; y < docHeight; y += 300) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(50);
        const checkInvisible = () =>
          page.evaluate(() => {
            for (const id of [
              "despre-mine",
              "preturi",
              "programare",
              "aftercare",
            ]) {
              const sec = document.getElementById(id);
              if (!sec) continue;
              const wrappers = Array.from(
                sec.querySelectorAll<HTMLElement>("[style*='opacity']")
              );
              for (const el of wrappers) {
                const rect = el.getBoundingClientRect();
                const inViewPx =
                  Math.min(rect.bottom, window.innerHeight) -
                  Math.max(rect.top, 0);
                const op = parseFloat(getComputedStyle(el).opacity);
                if (inViewPx > 60 && op < 0.9) {
                  return { id, inViewPx, op };
                }
              }
            }
            return null;
          });

        let invisibleSection = await checkInvisible();
        if (invisibleSection) {
          await page.waitForTimeout(600);
          invisibleSection = await checkInvisible();
        }
        expect(invisibleSection).toBeNull();
      }

      await context.close();
    }
  });
});
