import { aercsTests } from "@/content/profile";
import { caseAt, COLS, colors, ROWS, type CaseState } from "@/lib/scenes/aercs";

/** A still of the 162 test cases, one square each, at one moment of the AERCS story. */
export function Cases({ at, label }: { at: number; label: string }) {
  const paths: Record<CaseState, string> = { waiting: "", pass: "", fail: "" };
  let marks = "";
  for (let i = 0; i < aercsTests.total; i++) {
    const state = caseAt(i, at);
    const x = Math.floor(i / ROWS);
    const y = i % ROWS;
    const gap = state === "fail" ? 0.02 : 0.11;
    const size = 1 - gap * 2;
    paths[state] += `M${x + gap} ${y + gap}h${size}v${size}h${-size}z`;
    if (state === "pass") marks += `M${x + 0.27} ${y + 0.53}l.17 .17 .3 -.38`;
    if (state === "fail") marks += `M${x + 0.26} ${y + 0.26}l.48 .48m0 -.48l-.48 .48`;
  }
  return (
    <svg viewBox={`0 0 ${COLS} ${ROWS}`} role="img" aria-label={label} className="block w-full">
      <path d={paths.pass} fill={colors.pass} />
      <path d={paths.fail} fill={colors.fail} />
      <path d={marks} fill="none" stroke={colors.paper} strokeWidth="0.13" />
    </svg>
  );
}
