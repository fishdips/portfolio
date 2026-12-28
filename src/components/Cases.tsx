import { aercsTests } from "@/content/profile";
import { BLOCK, caseAt, colors } from "@/lib/scenes/aercs";

/** A still of the 162 test cases, one square each, at one moment of the AERCS story. */
export function Cases({ at, label }: { at: number; label: string }) {
  const { cols, rows } = BLOCK;
  const squares = Array.from({ length: aercsTests.total }, (_, i) => ({
    x: Math.floor(i / rows),
    y: i % rows,
    failed: caseAt(i, at) === "fail",
  }));
  return (
    <svg viewBox={`0 0 ${cols} ${rows}`} role="img" aria-label={label} className="block w-full">
      {squares.map(({ x, y, failed }) => (
        <rect
          key={`${x}-${y}`}
          x={x + 0.14}
          y={y + 0.14}
          width="0.72"
          height="0.72"
          rx="0.16"
          fill={failed ? colors.fail : colors.pass}
        />
      ))}
      <path
        d={squares
          .filter((square) => square.failed)
          .map(({ x, y }) => `M${x + 0.34} ${y + 0.34}l.32 .32m0 -.32l-.32 .32`)
          .join("")}
        fill="none"
        stroke={colors.paper}
        strokeWidth="0.12"
      />
    </svg>
  );
}
