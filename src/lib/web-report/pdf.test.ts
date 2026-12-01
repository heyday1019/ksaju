import { describe, expect, it } from "vitest";
import { buildReportPdf } from "./pdf";

function contentStreams(pdf: string): string[] {
  return Array.from(
    pdf.matchAll(/<< \/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream\nendobj\n/g),
    ([, length, contents]) => {
      const stream = `${contents}\n`;
      expect(new TextEncoder().encode(stream).byteLength).toBe(Number(length));
      return stream;
    },
  );
}

const report = {
  title: "A Year in Review",
  subtitle: "A personal report for 2027",
  sections: [{ title: "What comes next", body: ["Make room for change."] }],
};

describe("buildReportPdf", () => {
  it("returns a deterministic, one-page A4 PDF Blob with real text operators", async () => {
    const blob = buildReportPdf(report);
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("application/pdf");
    const pdf = await blob.text();
    expect(pdf.startsWith("%PDF-1.4\n")).toBe(true);
    expect(pdf.endsWith("%%EOF\n")).toBe(true);
    expect(pdf).toContain("/MediaBox [0 0 595.28 841.89]");
    expect(pdf).toContain("/Type /Pages /Count 1");
    const [stream] = contentStreams(pdf);
    const text = Array.from(stream.matchAll(/Tm \(([^)]*)\) Tj ET/g), ([, line]) => line);
    expect(text).toEqual([
      report.title,
      report.subtitle,
      report.sections[0].title,
      report.sections[0].body[0],
      "Page 1 / 1",
    ]);
    expect(await buildReportPdf(report).text()).toBe(pdf);
    expect(contentStreams(await buildReportPdf({ title: "", subtitle: "", sections: [] }).text())).toHaveLength(1);
  });

  it("escapes literal delimiters and normalizes line breaks, controls and non-ASCII input", async () => {
    const pdf = await buildReportPdf({
      title: "A (draft) \\ report",
      subtitle: "Cafe\u0301\u00a0\u2014\t\u201cHello\u201d\u2028Second line\r\nThird line",
      sections: [{ title: "\uff26\uff4f\uff43\uff55\uff53", body: ["before\0after \u1e0b \u97d3\u{1f680}", ") Tj ET (still text"] }],
    }).text();
    const [stream] = contentStreams(pdf);
    expect(stream).toContain(String.raw`(A \(draft\) \\ report) Tj ET`);
    expect(stream).toContain(String.raw`(Caf\351 \227 \223Hello\224) Tj ET`);
    expect(stream).toContain("(Second line) Tj ET");
    expect(stream).toContain("(Third line) Tj ET");
    expect(stream).toContain("(Focus) Tj ET");
    expect(stream).toContain("(before after d ??) Tj ET");
    expect(stream).toContain(String.raw`(\) Tj ET \(still text) Tj ET`);
    expect(Array.from(pdf, (char) => char.charCodeAt(0)).every((code) => code < 128)).toBe(true);
  });

  it("paginates in order, keeps a section heading with its first paragraph, and wraps long tokens", async () => {
    const firstLines = Array.from({ length: 31 }, (_, index) => `First line ${index + 1}`);
    const otherLines = Array.from({ length: 85 }, (_, index) => `Second line ${index + 1}`);
    const longToken = "W".repeat(160);
    const pdf = await buildReportPdf({
      title: report.title,
      subtitle: report.subtitle,
      sections: [
        { title: "First section", body: [firstLines.join("\n")] },
        { title: "Next section", body: [otherLines.join("\n"), longToken] },
      ],
    }).text();
    const streams = contentStreams(pdf);
    expect(streams.length).toBeGreaterThan(2);
    expect(pdf).toContain(`/Type /Pages /Count ${streams.length} `);
    expect(streams[0]).toContain("(First line 31) Tj ET");
    expect(streams[0]).not.toContain("(Next section) Tj ET");
    expect(streams[1]).toContain("(Next section) Tj ET");
    expect(streams[1]).toContain("(Second line 1) Tj ET");
    for (const [index, stream] of streams.entries()) {
      expect(stream).toContain(`(Page ${index + 1} / ${streams.length}) Tj ET`);
      for (const [, y] of stream.matchAll(/64\.00 ([\d.]+) Tm/g)) {
        expect(Number(y)).toBeGreaterThan(80);
        expect(Number(y)).toBeLessThan(752);
      }
    }
    const allText = streams.join("");
    expect(Array.from(allText.matchAll(/\((First line \d+|Second line \d+)\) Tj/g), ([, line]) => line)).toEqual([
      ...firstLines,
      ...otherLines,
    ]);
    const fragments = Array.from(allText.matchAll(/\((W+)\) Tj/g), ([, line]) => line);
    expect(fragments.length).toBeGreaterThan(1);
    expect(fragments.join("")).toBe(longToken);
    expect(fragments.every((line) => line.length * 11 * 0.944 <= 595.28 - 128)).toBe(true);
  });

  it("writes fixed-width xref entries that point to each object by byte offset", async () => {
    const blob = buildReportPdf({
      ...report,
      sections: [{ title: "Caf\u00e9", body: ["An en dash \u2013 and \u2018quotes\u2019. ".repeat(300)] }],
    });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const decoder = new TextDecoder();
    const pdf = decoder.decode(bytes);
    const xrefStart = Number(/\nstartxref\n(\d+)\n%%EOF\n$/.exec(pdf)?.[1]);
    const table = decoder.decode(bytes.subarray(xrefStart));
    const header = /^xref\n0 (\d+)\n/.exec(table);
    expect(header).not.toBeNull();
    const objectCount = Number(header![1]);
    expect(objectCount - 1).toBe(Array.from(pdf.matchAll(/^\d+ 0 obj$/gm)).length);
    const entriesOffset = header![0].length;
    expect(table.slice(entriesOffset, entriesOffset + 20)).toBe("0000000000 65535 f \n");
    for (let id = 1; id < objectCount; id++) {
      const offset = entriesOffset + id * 20;
      const entry = /^(\d{10}) 00000 n \n$/.exec(table.slice(offset, offset + 20));
      expect(entry).not.toBeNull();
      const objectOffset = Number(entry![1]);
      const objectHeader = `${id} 0 obj\n`;
      expect(decoder.decode(bytes.subarray(objectOffset, objectOffset + objectHeader.length))).toBe(objectHeader);
    }
    expect(table.slice(entriesOffset + objectCount * 20)).toMatch(`trailer\n<< /Size ${objectCount} /Root 1 0 R /Info 5 0 R >>`);
    expect(contentStreams(pdf).length).toBeGreaterThan(1);
  });
});
