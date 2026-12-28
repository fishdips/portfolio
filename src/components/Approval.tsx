"use client";

import { useState } from "react";
import { Mark } from "./bench/Mark";

const start = [
  { id: "TXN-0012", plan: "Monthly", approved: true },
  { id: "TXN-0013", plan: "Annual", approved: false },
  { id: "TXN-0014", plan: "Monthly", approved: false },
];

/** The approval step from the ServiceNow app, small enough to try: nothing goes through until the manager says so. */
export function Approval() {
  const [rows, setRows] = useState(start);
  const waiting = rows.filter((row) => !row.approved).length;

  return (
    <div className="approval border-2 border-ink bg-paper">
      <table className="w-full text-left">
        <caption className="border-b-2 border-ink px-[min(1rem,4vw)] py-3 text-left font-bold">
          You are the manager.{" "}
          <span role="status">{waiting ? `${waiting} waiting for you.` : "Nothing left to approve."}</span>
        </caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Transaction</th>
            <th scope="col" className="approval-plan">
              Plan
            </th>
            <th scope="col">Decision</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-ink last:border-0">
              <th scope="row" className="px-[min(1rem,4vw)] py-2 text-left font-semibold tabular-nums">
                {row.id}
              </th>
              <td className="approval-plan px-2 py-2">{row.plan}</td>
              <td className="h-15 w-[min(9rem,40vw)] px-[min(1rem,4vw)] py-2">
                {row.approved ? (
                  <span className="flex items-center justify-end gap-2 font-bold">
                    <Mark pass /> Approved
                  </span>
                ) : (
                  <button
                    type="button"
                    className="btn btn-line btn-small ml-auto flex"
                    aria-label={`Approve ${row.id}`}
                    onClick={(e) => {
                      const table = e.currentTarget.closest("tbody");
                      setRows(rows.map((r) => (r.id === row.id ? { ...r, approved: true } : r)));
                      // This button goes away, so hand the keyboard to the next one.
                      requestAnimationFrame(() => table?.querySelector("button")?.focus());
                    }}
                  >
                    Approve
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
