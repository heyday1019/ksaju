export type ReportPdfInput = {
  title: string;
  subtitle: string;
  sections: { title: string; body: string[] }[];
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 64;
const TEXT_WIDTH = PAGE_WIDTH - 2 * MARGIN;
const TOP = 752;
const BOTTOM = 80;
const INK = "0.15 0.13 0.20";
const MUTED = "0.34 0.31 0.39";
const ACCENT = "0.37 0.24 0.49";
const RULE = "0.87 0.83 0.90";

type Font = "F1" | "F2";
type TextStyle = { font: Font; size: number; leading: number; color: string };
const TITLE: TextStyle = { font: "F2", size: 32, leading: 40, color: INK };
const SUBTITLE: TextStyle = { font: "F1", size: 14, leading: 21, color: MUTED };
const HEADING: TextStyle = { font: "F2", size: 17, leading: 24, color: ACCENT };
const BODY: TextStyle = { font: "F1", size: 11, leading: 17, color: INK };
const FOOTER: TextStyle = { font: "F1", size: 9, leading: 13, color: MUTED };

// Standard Helvetica metrics for ASCII 0x20 through 0x7e, in 1/1000 em.
const WIDTHS: Record<Font, readonly number[]> = {
  F1: [
    278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
    1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
    333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
    556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
  ],
  F2: [
    278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
    975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
    667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
    333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
    611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
  ],
};

// WinAnsi's non-Latin-1 printing characters. Undefined byte slots are omitted.
const WIN_ANSI_EXTRA = new Map<number, number>([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84],
  [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88],
  [0x2030, 0x89], [0x0160, 0x8a], [0x2039, 0x8b], [0x0152, 0x8c],
  [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92], [0x201c, 0x93],
  [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b],
  [0x0153, 0x9c], [0x017e, 0x9e], [0x0178, 0x9f],
]);

function winAnsiByte(char: string): number | undefined {
  const code = char.codePointAt(0)!;
  return (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)
    ? code
    : WIN_ANSI_EXTRA.get(code);
}

function normalizeText(text: string): string {
  const cleaned = text
    .normalize("NFKC")
    .replace(/\r\n?|[\u0085\u2028\u2029]/g, "\n")
    .replace(/[\u2010-\u2012\u2212]/g, "-")
    .replace(/[\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufe0e\ufe0f\ufeff]/g, "");

  let supported = "";
  for (const char of cleaned) {
    const code = char.charCodeAt(0);
    if (char === "\n") supported += char;
    // Replace controls and other remaining whitespace instead of emitting it.
    else if (code < 0x20 || (code >= 0x7f && code <= 0x9f) || /\s/.test(char)) supported += " ";
    else if (winAnsiByte(char) !== undefined) supported += char;
    else {
      const base = char.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      supported += /^[A-Za-z]$/.test(base) ? base : "?";
    }
  }
  return supported.trim();
}

function pdfLiteral(text: string): string {
  let escaped = "(";
  for (const char of text) {
    const byte = winAnsiByte(char) ?? 0x3f;
    if (byte > 0x7e) escaped += `\\${byte.toString(8).padStart(3, "0")}`;
    else if (char === "(" || char === ")" || char === "\\") escaped += `\\${char}`;
    else escaped += String.fromCharCode(byte);
  }
  return `${escaped})`;
}

function glyphWidth(char: string, style: TextStyle): number {
  const base = char.normalize("NFD").charCodeAt(0);
  // Allow ample room for other WinAnsi glyphs without a font dependency.
  return ((WIDTHS[style.font][base - 32] ?? 1100) * style.size) / 1000;
}

function textWidth(text: string, style: TextStyle): number {
  let width = 0;
  for (const char of text) width += glyphWidth(char, style);
  return width;
}

function wrapText(text: string, style: TextStyle): string[] {
  if (!text) return [];
  const lines: string[] = [];
  const space = glyphWidth(" ", style);
  for (const hardLine of text.split("\n")) {
    let line = "";
    let width = 0;
    for (const word of hardLine.trim().split(/ +/)) {
      const wordWidth = textWidth(word, style);
      if (line && width + space + wordWidth > TEXT_WIDTH) {
        lines.push(line);
        line = "";
        width = 0;
      }
      if (wordWidth <= TEXT_WIDTH) {
        if (line) {
          line += " ";
          width += space;
        }
        line += word;
        width += wordWidth;
      } else {
        // Break a token such as a very long URL if it cannot fit on a line.
        for (const char of word) {
          const advance = glyphWidth(char, style);
          if (width + advance > TEXT_WIDTH) {
            lines.push(line);
            line = "";
            width = 0;
          }
          line += char;
          width += advance;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawText(text: string, style: TextStyle, x: number, y: number): string {
  return `BT /${style.font} ${style.size} Tf ${style.color} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm ${pdfLiteral(text)} Tj ET\n`;
}

function layout(title: string, input: ReportPdfInput): string[][] {
  const pages: string[][] = [[]];
  let y = TOP;

  function ensureRoom(height: number) {
    if (y - height < BOTTOM && y !== TOP) {
      pages.push([]);
      y = TOP;
    }
  }

  function beginBlock(gap: number, height: number) {
    // Oversized blocks skip the preflight and let drawLines split them.
    ensureRoom(height <= TOP - BOTTOM ? height + gap : 0);
    if (y !== TOP) y = Math.max(BOTTOM, y - gap);
  }

  function drawLines(lines: string[], style: TextStyle, keepAfter = 0) {
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (!line) {
        if (y !== TOP) y = Math.max(BOTTOM, y - style.leading);
        continue;
      }
      ensureRoom(style.leading + (index === lines.length - 1 ? keepAfter : 0));
      pages[pages.length - 1].push(drawText(line, style, MARGIN, y - style.size));
      y -= style.leading;
    }
  }

  const subtitle = wrapText(normalizeText(input.subtitle), SUBTITLE);
  drawLines(wrapText(title, TITLE), TITLE, subtitle.length ? 4 + SUBTITLE.leading : 0);
  if (subtitle.length) {
    beginBlock(4, SUBTITLE.leading);
    drawLines(subtitle, SUBTITLE);
  }

  let firstSection = true;
  for (const section of input.sections) {
    const heading = wrapText(normalizeText(section.title), HEADING);
    const paragraphs = section.body
      .map((paragraph) => wrapText(normalizeText(paragraph), BODY))
      .filter((lines) => lines.length > 0);
    if (!heading.length && !paragraphs.length) continue;
    const sectionGap = firstSection ? 30 : 22;
    const firstBodyHeight = paragraphs.length ? Math.min(2, paragraphs[0].length) * BODY.leading : 0;
    if (heading.length) {
      const keepAfter = firstBodyHeight ? 5 + firstBodyHeight : 0;
      beginBlock(sectionGap, heading.length * HEADING.leading + keepAfter);
      drawLines(heading, HEADING, keepAfter);
    }
    paragraphs.forEach((lines, index) => {
      const gap = index === 0 ? (heading.length ? 5 : sectionGap) : 9;
      beginBlock(gap, Math.min(2, lines.length) * BODY.leading);
      drawLines(lines, BODY);
    });
    firstSection = false;
  }

  return pages;
}

function pageStream(lines: string[], index: number, pageCount: number): string {
  const right = (PAGE_WIDTH - MARGIN).toFixed(2);
  const pageLabel = `Page ${index + 1} / ${pageCount}`;
  return [
    `${RULE} RG 0.7 w ${MARGIN} 782 m ${right} 782 l S\n`,
    `${ACCENT} RG 2.5 w ${MARGIN} 782 m ${MARGIN + 46} 782 l S\n`,
    ...lines,
    `${RULE} RG 0.7 w ${MARGIN} 55 m ${right} 55 l S\n`,
    drawText(pageLabel, FOOTER, PAGE_WIDTH - MARGIN - textWidth(pageLabel, FOOTER), 37),
  ].join("");
}

function metadataString(text: string): string {
  // PDF metadata uses a UTF-16BE text string with a BOM, not the font's WinAnsi encoding.
  let hex = "FEFF";
  for (let index = 0; index < text.length; index++) {
    hex += text.charCodeAt(index).toString(16).padStart(4, "0");
  }
  return `<${hex}>`;
}

/**
 * Builds a searchable, English-first A4 PDF using the standard PDF fonts.
 * Unicode input is compatibility-normalized. WinAnsi accents and punctuation
 * remain selectable; other Latin accents fall back to their ASCII base when
 * possible. Unsupported glyphs (e.g. Hangul and emoji) render as '?' per code point.
 */
export function buildReportPdf(input: ReportPdfInput): Blob {
  const title = normalizeText(input.title);
  const pages = layout(title, input);
  const encoder = new TextEncoder();
  const chunks: BlobPart[] = [];
  const offsets: number[] = [0];
  let length = 0;

  function append(text: string) {
    const bytes = encoder.encode(text);
    chunks.push(bytes);
    length += bytes.byteLength;
  }

  function writeObject(id: number, object: string) {
    offsets[id] = length;
    append(`${id} 0 obj\n${object}\nendobj\n`);
  }

  append("%PDF-1.4\n");
  const firstPageId = 6;
  const pageIds = pages.map((_, index) => firstPageId + 2 * index);
  writeObject(1, "<< /Type /Catalog /Pages 2 0 R /Lang (en) >>");
  writeObject(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`);
  writeObject(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  writeObject(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  writeObject(5, `<< /Title ${metadataString(title)} >>`);

  for (let index = 0; index < pages.length; index++) {
    const id = pageIds[index];
    const stream = pageStream(pages[index], index, pages.length);
    writeObject(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${id + 1} 0 R >>`);
    // WinAnsi bytes are escaped as ASCII octal, so stream string length is its byte length.
    writeObject(id + 1, `<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
  }

  const xrefStart = length;
  const entries = offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`);
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n${entries.join("")}`);
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}

/** Call from a browser click handler to save a locally generated report. */
export function downloadReportPdf(input: ReportPdfInput, filename = "saju-report.pdf"): void {
  const url = URL.createObjectURL(buildReportPdf(input));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Do not revoke before the browser has had a chance to start the download.
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  }
}
