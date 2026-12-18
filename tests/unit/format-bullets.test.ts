import { describe, expect, it } from "vitest";
import { parseIncludesList } from "@/lib/format";

describe("parseIncludesList", () => {
  it("returns empty structure for blank inputs", () => {
    expect(parseIncludesList("")).toEqual({
      heading: null,
      items: [],
      plainText: null,
    });
    expect(parseIncludesList("   \n  \r\n ")).toEqual({
      heading: null,
      items: [],
      plainText: null,
    });
  });

  it("preserves legacy single-line paragraphs as plainText", () => {
    expect(
      parseIncludesList("Include schiță, pregătire stencil și instrucțiuni aftercare.")
    ).toEqual({
      heading: null,
      items: [],
      plainText: "Include schiță, pregătire stencil și instrucțiuni aftercare.",
    });
  });

  it("parses single-line bullet prefix into a bullet item", () => {
    expect(parseIncludesList("- Consultație inclusă")).toEqual({
      heading: null,
      items: ["Consultație inclusă"],
      plainText: null,
    });
  });

  it("parses heading ending with colon followed by bullet lines", () => {
    const raw = [
      "Servicii incluse:",
      "- Consultație și discutarea designului",
      "• Pregătirea și aplicarea stencilului",
      "* Materiale sterile de unică folosință",
      "Ghid de îngrijire (aftercare)",
    ].join("\n");

    expect(parseIncludesList(raw)).toEqual({
      heading: "Servicii incluse:",
      items: [
        "Consultație și discutarea designului",
        "Pregătirea și aplicarea stencilului",
        "Materiale sterile de unică folosință",
        "Ghid de îngrijire (aftercare)",
      ],
      plainText: null,
    });
  });

  it("parses multi-line items without heading into bullet items", () => {
    const raw = "Consultație\r\nStencil inclus\r\nAftercare inclus";
    expect(parseIncludesList(raw)).toEqual({
      heading: null,
      items: ["Consultație", "Stencil inclus", "Aftercare inclus"],
      plainText: null,
    });
  });
});
