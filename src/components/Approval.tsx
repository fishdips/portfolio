"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/motion";
import { Mark } from "./Mark";

const payments = [
  { id: "TXN-0012", plan: "Monthly" },
  { id: "TXN-0013", plan: "Annual" },
  { id: "TXN-0014", plan: "Monthly" },
];

/** The approval step from the ServiceNow app: nothing goes through until the manager signs off. Plays once. */
export function Approval() {
  const ref = useRef<HTMLDivElement>(null);
  const [approved, setApproved] = useState(payments.length);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || el.getBoundingClientRect().top < innerHeight * 0.8) return;
    let timer = 0;
    // Back to the start while it is still out of view.
    setApproved(0);
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        let done = 0;
        timer = window.setInterval(() => {
          setApproved(++done);
          if (done === payments.length) clearInterval(timer);
        }, 650);
      },
      { threshold: 0.8 },
    );
    watch.observe(el);
    return () => {
      clearInterval(timer);
      watch.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className="approval shot">
      <table className="w-full text-left">
        <caption className="px-[min(1.5rem,5vw)] py-4 text-left font-semibold">
          Payments for the manager to sign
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
          {payments.map((payment, i) => (
            <tr key={payment.id} className="border-t border-line">
              <th scope="row" className="approval-id h-16 px-[min(1.5rem,5vw)] py-2 text-left font-medium tabular-nums">
                {payment.id}
              </th>
              <td className="approval-plan px-2 py-2 text-soft">{payment.plan}</td>
              <td className="px-[min(1.5rem,5vw)] py-2">
                <span className="approval-state" data-on={i < approved}>
                  <span className="text-soft">Waiting</span>
                  <span className="flex items-center gap-2 font-semibold">
                    <Mark /> Approved
                  </span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
