// The arithmetic behind the page's own checks. No browser code, so tests can cover it.

export type Rgb = [number, number, number];

/** Reads the color formats browsers report: rgb(), rgba() and color(srgb ...). */
export function parseColor(css: string): { rgb: Rgb; alpha: number } | null {
  const numbers = css.match(/-?[\d.]+(?:e-?\d+)?%?/g)?.map((n) => (n.endsWith("%") ? parseFloat(n) / 100 : Number(n)));
  if (!numbers || numbers.length < 3) return null;
  const alpha = numbers[3] ?? 1;
  if (css.startsWith("rgb")) return { rgb: [numbers[0], numbers[1], numbers[2]], alpha };
  if (css.startsWith("color(srgb")) {
    const [r, g, b] = numbers.map((n) => n * 255);
    return { rgb: [r, g, b], alpha };
  }
  return null;
}

/** Relative luminance, as WCAG defines it. */
function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast between two colors: 1 (the same) to 21 (black on white). */
export function contrast(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Large text may have less contrast: 24px and up, or bold from 18.66px. */
export function contrastNeeded(fontSize: number, fontWeight: number): number {
  return fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700) ? 3 : 4.5;
}

/** Do headings go down one level at a time, starting from a single h1? */
export function headingsInOrder(levels: number[]): boolean {
  if (levels[0] !== 1 || levels.filter((l) => l === 1).length !== 1) return false;
  return levels.every((level, i) => i === 0 || level <= levels[i - 1] + 1);
}

// "break it." in the headline gets wider first (the font's own width axis), then bigger.
export const WIDEST = 1.507; // how much wider the word is at the font's widest setting

export function stretchFor(ratio: number): { width: number; scale: number } {
  const r = Math.max(ratio, 1);
  const widened = Math.min(r, WIDEST);
  return { width: 100 + ((widened - 1) / (WIDEST - 1)) * 50, scale: r / widened };
}
