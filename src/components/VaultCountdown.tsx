"use client";

import { useEffect, useRef, useState } from "react";
import { follow, passing } from "@/lib/scroll";

const DAYS = 30;
const papers = ["Insurance", "Land title", "Will"];

/**
 * VaultTech's one rule, played by the scroll: the vault moves along its days, and on its date the
 * documents go to the person who inherits them and the vault is deleted.
 */
export function VaultCountdown() {
  const ref = useRef<HTMLDivElement>(null);
  const [days, setDays] = useState(0);
  const sent = days === 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return follow(el, {
      goal: () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : passing(el, 0.82, 0.42)),
      draw: (at) => {
        el.style.setProperty("--t", String(at));
        setDays(Math.round((1 - at) * DAYS));
      },
    });
  }, []);

  return (
    <div
      ref={ref}
      className="countdown"
      data-sent={sent}
      role="img"
      aria-label="A vault called Family documents counts down 30 days. On its date, its three files are emailed to Maria and the vault is deleted."
    >
      <div className="countdown-days">
        {Array.from({ length: DAYS + 1 }, (_, day) => (
          <i key={day} data-gone={day < DAYS - days} />
        ))}
      </div>
      <div className="countdown-heir">
        <b>Maria</b>
        <span>{sent ? "3 files by email" : "inherits it"}</span>
      </div>
      <div className="countdown-vault">
        <b>Family documents</b>
        <span>{sent ? "Vault deleted" : `${days} ${days === 1 ? "day" : "days"} left`}</span>
      </div>
      {papers.map((paper, i) => (
        <span key={paper} className="countdown-paper" style={{ "--i": i } as React.CSSProperties}>
          {paper}
        </span>
      ))}
    </div>
  );
}
