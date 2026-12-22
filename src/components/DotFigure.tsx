import { AT_REST, BOX, CASES, dotPath, place, type Dot, type ShapeName, type Tone } from "@/lib/dots/shapes";

const tones: Tone[] = ["dim", "ink", "pass"];
const stroke: Record<Tone, string> = {
  dim: "var(--color-line)",
  ink: "var(--color-ink)",
  pass: "var(--color-pass)",
  fail: "var(--color-fail)",
};

/** A finished dot picture as plain SVG: what you see without JavaScript or with reduced motion. */
export function DotFigure({ shape, className }: { shape: ShapeName; className?: string }) {
  // One path per colour and size, instead of 162 separate circles.
  const groups = new Map<string, { tone: Tone; size: number; dots: Dot[] }>();
  for (const tone of tones) {
    for (let i = 0; i < CASES; i++) {
      const dot = place(shape, i, AT_REST);
      if (dot.tone !== tone || dot.size < 0.05) continue;
      const key = `${tone}-${dot.size.toFixed(1)}`;
      const group = groups.get(key) ?? { tone, size: dot.size, dots: [] };
      group.dots.push(dot);
      groups.set(key, group);
    }
  }
  return (
    <svg viewBox={`0 0 ${BOX.w} ${BOX.h}`} aria-hidden="true" className={className}>
      {[...groups].map(([key, { tone, size, dots }]) => (
        <path
          key={key}
          d={dotPath(dots)}
          fill="none"
          stroke={stroke[tone]}
          strokeWidth={(size * 0.72).toFixed(2)}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
