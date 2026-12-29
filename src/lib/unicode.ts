export function wordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function graphemeLength(text: string): number {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return [...segmenter.segment(text)].length;
  }
  return [...text].length;
}

export function normalizeText(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();
}

const DEVANAGARI_DIGITS = "०१२३४५६७८९";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function foldDigits(text: string): string {
  return text.replace(/[०-९٠-٩]/g, (ch) => {
    const d = DEVANAGARI_DIGITS.indexOf(ch);
    if (d >= 0) return String(d);
    const a = ARABIC_DIGITS.indexOf(ch);
    return a >= 0 ? String(a) : ch;
  });
}
