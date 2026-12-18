import { describe, expect, it } from "vitest";
import { formatPricingTierSizeLabel } from "@/lib/format";

describe("formatPricingTierSizeLabel", () => {
  it("formats ranges expressed with 'intre ... si ... cm'", () => {
    expect(
      formatPricingTierSizeLabel(
        "Tatuaje Mici",
        "Tatuaje cu dimensiuni intre 1 si 6 cm, de la modele simple..."
      )
    ).toBe("Tatuaje Mici (1–6 cm)");

    expect(
      formatPricingTierSizeLabel(
        "Tatuaje Medii",
        "Tatuaje cu dimensiuni intre 6 si 10 cm, de la modele..."
      )
    ).toBe("Tatuaje Medii (6–10 cm)");

    expect(
      formatPricingTierSizeLabel(
        "Tatuaje Mari",
        "Tatuaje cu dimensiuni intre 10 si 15 cm, de la modele realiste..."
      )
    ).toBe("Tatuaje Mari (10–15 cm)");
  });

  it("formats dash and en-dash cm ranges in RO and EN", () => {
    expect(
      formatPricingTierSizeLabel(
        "Tatuaje medii",
        "Compoziții echilibrate pentru antebraț (aprox. 10–18 cm)."
      )
    ).toBe("Tatuaje medii (10–18 cm)");

    expect(
      formatPricingTierSizeLabel(
        "Small Tattoos",
        "Minimalist symbols up to roughly 7–8 cm."
      )
    ).toBe("Small Tattoos (7–8 cm)");
  });

  it("formats upper bounds and returns plain tier name when no cm dimensions exist", () => {
    expect(
      formatPricingTierSizeLabel(
        "Tatuaje mici",
        "Lucrări fine line până la 8 cm."
      )
    ).toBe("Tatuaje mici (≤ 8 cm)");

    expect(
      formatPricingTierSizeLabel(
        "Proiecte personalizate",
        "Lucrări unicat concepute integral de la zero."
      )
    ).toBe("Proiecte personalizate");
  });
});
