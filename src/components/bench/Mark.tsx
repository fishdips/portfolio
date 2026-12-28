/** A tick, a cross or an empty square while waiting. The words next to it say the same. */
export function Mark({ pass }: { pass: boolean | null }) {
  return (
    <span className="mark" data-pass={pass ?? "wait"} aria-hidden="true">
      {pass !== null && (
        <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.6">
          <path d={pass ? "M2 7.5 5.6 11 12 3.4" : "M2.6 2.6 11.4 11.4 M11.4 2.6 2.6 11.4"} />
        </svg>
      )}
    </span>
  );
}
