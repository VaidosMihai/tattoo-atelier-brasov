import { describe, expect, it } from "vitest";
import { parseIncludesList, parseRichTextBlocks } from "@/lib/format";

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

  it("parses inline bullet separators and heading with first item on line 1", () => {
    expect(
      parseIncludesList(
        "Servicii incluse: Consultație • Stencil • Materiale sterile"
      )
    ).toEqual({
      heading: "Servicii incluse:",
      items: ["Consultație", "Stencil", "Materiale sterile"],
      plainText: null,
    });

    expect(parseIncludesList("Consultație • Stencil • Aftercare")).toEqual({
      heading: null,
      items: ["Consultație", "Stencil", "Aftercare"],
      plainText: null,
    });

    expect(
      parseIncludesList("Servicii incluse: Consultație\nStencil\nAftercare")
    ).toEqual({
      heading: "Servicii incluse:",
      items: ["Consultație", "Stencil", "Aftercare"],
      plainText: null,
    });
  });
});

describe("parseRichTextBlocks", () => {
  it("keeps plain text as a paragraph block", () => {
    expect(
      parseRichTextBlocks("Tatuaje între 1 și 6 cm, linii curate și detalii.")
    ).toEqual([
      {
        type: "paragraph",
        text: "Tatuaje între 1 și 6 cm, linii curate și detalii.",
      },
    ]);
  });

  it("parses bullet lists using '•' or '-' markers", () => {
    const raw = [
      "• Dimensiuni între 1 și 6 cm",
      "• Ideal pentru simboluri minimaliste",
      "- Include retuș gratuit",
    ].join("\n");

    expect(parseRichTextBlocks(raw)).toEqual([
      {
        type: "list",
        items: [
          "Dimensiuni între 1 și 6 cm",
          "Ideal pentru simboluri minimaliste",
          "Include retuș gratuit",
        ],
      },
    ]);
  });

  it("parses mixed intro paragraph and bullet items in order", () => {
    const raw = [
      "Lucrare detaliată cu contrast puternic.",
      "• Durată medie 4 ore",
      "• Stencil personalizat",
    ].join("\n");

    expect(parseRichTextBlocks(raw)).toEqual([
      { type: "paragraph", text: "Lucrare detaliată cu contrast puternic." },
      {
        type: "list",
        items: ["Durată medie 4 ore", "Stencil personalizat"],
      },
    ]);
  });
});
