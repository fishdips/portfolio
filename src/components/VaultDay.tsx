"use client";

import { useState } from "react";
import { Handle } from "./bench/Handle";

const DAYS = 30;
const papers = ["Insurance", "Land title", "Will"];

/**
 * VaultTech's one rule, small enough to try: pull the vault along its days. On its date the
 * documents go to the person who inherits them and the vault is deleted. Pull it back to undo.
 */
export function VaultDay() {
  const [t, setT] = useState(0);
  const days = Math.round((1 - t) * DAYS);
  const sent = days === 0;
  const left = days === 1 ? "1 day left" : `${days} days left`;

  return (
    <div className="vault-day" data-sent={sent} style={{ "--t": sent ? 1 : t } as React.CSSProperties}>
      <div className="vault-track" data-stop="Try it" data-stop-size="" data-stop-gap="14">
        <div className="vault-days" aria-hidden="true">
          {Array.from({ length: DAYS + 1 }, (_, day) => (
            <i key={day} data-gone={day < DAYS - days} />
          ))}
        </div>

        <div className="vault-tray">
          <b>Maria</b>
          <span>{sent ? "3 files by email" : "inherits it"}</span>
        </div>

        <div className="vault-box">
          <b>Family documents</b>
          <span>{sent ? "Vault deleted" : left}</span>
          <Handle
            label="Pull the vault to its date"
            value={t}
            valueText={sent ? "The date has come. Maria got the files by email and the vault is deleted." : left}
            toValue={(dx, _dy, from) => from + dx / Math.max(1, reach())}
            onChange={(v) => setT(Math.min(Math.max(v, 0), 1))}
            className="vault-handle"
          >
            {t === 0 && <span className="handle-tip vault-tip">Pull me to the date</span>}
          </Handle>
        </div>

        {papers.map((paper, i) => (
          <span key={paper} className="vault-paper" style={{ "--i": i } as React.CSSProperties}>
            {paper}
          </span>
        ))}
      </div>
    </div>
  );
}

/** How far the vault can travel, in pixels, on this screen. */
function reach() {
  const track = document.querySelector<HTMLElement>(".vault-track");
  const box = track?.querySelector<HTMLElement>(".vault-box");
  const tray = track?.querySelector<HTMLElement>(".vault-tray");
  return track && box && tray ? track.clientWidth - box.offsetWidth - tray.offsetWidth : 300;
}
