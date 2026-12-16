import type { ProjectVisual as Kind } from "@/content/profile";

// Small diagrams drawn from each project's real structure. They are
// decorative (aria-hidden): the card and dialog text say the same in words.

const box = "rounded-md border border-line bg-card px-2 py-1.5 font-mono text-[11px] leading-tight";

function TestRun() {
  return (
    <div className="grid gap-2 font-mono text-[11px]">
      <div className="flex justify-between text-muted">
        <span>test run · 162 cases</span>
        <span>round 1 → 2</span>
      </div>
      <Bar label="Round 1" passed={153} total={162} />
      <Bar label="Retest" passed={162} total={162} />
      <div className="mt-1 grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-1 text-muted">
        <span className="text-pass">PASS</span>
        <span>Reference evidence · staff</span>
        <span>M3</span>
        <span className="text-pass">PASS</span>
        <span>Reference evidence · admin</span>
        <span>M3</span>
      </div>
    </div>
  );
}

function Bar({ label, passed, total }: { label: string; passed: number; total: number }) {
  return (
    <div className="grid grid-cols-[4.5rem_1fr_3.5rem] items-center gap-2">
      <span className="text-muted">{label}</span>
      <span className="h-2 overflow-hidden rounded-full bg-line">
        <span className="block h-full rounded-full bg-pass" style={{ width: `${(passed / total) * 100}%` }} />
      </span>
      <span className="text-right">
        {passed}/{total}
      </span>
    </div>
  );
}

function Layers() {
  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-2 gap-2">
        <span className={box}>React web</span>
        <span className={box}>Kotlin Android</span>
      </div>
      <Arrow />
      <span className={`${box} bg-ink text-paper`}>Spring Boot API</span>
      <Arrow />
      <span className={box}>PostgreSQL · Supabase</span>
    </div>
  );
}

function Aws() {
  return (
    <div className="grid gap-2">
      <span className={box}>Load balancer</span>
      <Arrow />
      <div className="rounded-md border border-dashed border-muted p-2">
        <span className="font-mono text-[10px] text-muted">private subnets · auto scaling</span>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          <span className={box}>PHP</span>
          <span className={box}>PHP</span>
          <span className={`${box} border-dashed text-muted`}>+</span>
        </div>
      </div>
      <Arrow />
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <span className={box}>RDS MySQL</span>
        <span className={`${box} bg-pass-soft`}>Secrets Manager</span>
      </div>
    </div>
  );
}

// discbar: the cover spins as a picture disc. It turns only while the card is
// hovered (33⅓ rpm, CSS in globals.css), never on its own.
const BARS = [5, 9, 14, 10, 17, 22, 15, 11, 19, 24, 18, 12, 8, 14, 20, 16, 10, 7, 12, 9, 6, 11, 8, 5];

function Disc() {
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <span className="disc-spin relative grid size-16 shrink-0 place-items-center rounded-full bg-[conic-gradient(from_40deg,#0d6b4b,#141518,#5b5e66,#0d6b4b)]">
          <span className="absolute inset-1.5 rounded-full border border-white/15" />
          <span className="absolute inset-3.5 rounded-full border border-white/10" />
          <span className="size-3 rounded-full bg-paper" />
        </span>
        <div className="min-w-0 font-mono text-[11px] leading-snug">
          <p className="truncate font-semibold">Now playing</p>
          <p className="truncate text-muted">LIB · LYR · SET</p>
          <div className="mt-2 flex gap-[3px]" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <span key={i} className={`size-[5px] rounded-full ${i < 7 ? "bg-pass" : "bg-line"}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex h-7 items-end gap-[3px]">
        {BARS.map((h, i) => (
          <span key={i} className="w-full rounded-sm bg-ink/80" style={{ height: `${h + 4}px` }} />
        ))}
      </div>
    </div>
  );
}

function Tables() {
  const rows = [
    ["TXN-0012", "Monthly", "Approved"],
    ["TXN-0013", "Annual", "Awaiting"],
    ["TXN-0014", "Monthly", "Approved"],
  ];
  return (
    <div className="overflow-hidden rounded-md border border-line bg-card font-mono text-[11px]">
      <div className="grid grid-cols-3 border-b border-line px-2 py-1.5 text-muted">
        <span>Transaction</span>
        <span>Plan</span>
        <span>Manager</span>
      </div>
      {rows.map(([id, plan, state]) => (
        <div key={id} className="grid grid-cols-3 border-b border-line px-2 py-1.5 last:border-0">
          <span>{id}</span>
          <span>{plan}</span>
          <span className={state === "Approved" ? "text-pass" : "text-muted"}>{state}</span>
        </div>
      ))}
    </div>
  );
}

function Arrow() {
  return <span className="mx-auto block h-3 w-px bg-muted" />;
}

const visuals: Record<Kind, () => React.JSX.Element> = {
  "test-run": TestRun,
  layers: Layers,
  aws: Aws,
  disc: Disc,
  tables: Tables,
};

export function ProjectVisual({ kind }: { kind: Kind }) {
  const Visual = visuals[kind];
  return (
    <div aria-hidden="true" className="select-none">
      <Visual />
    </div>
  );
}
