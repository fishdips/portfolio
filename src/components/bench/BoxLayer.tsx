"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useBench } from "./Bench";

type Sides = [top: number, right: number, bottom: number, left: number];
type Box = {
  name: string;
  /** Pictures and sections that hold other measured boxes stay unfilled, so nothing gets tinted twice. */
  hollow: boolean;
  /** Only a line around it: the opening already wears the inspector's colors. */
  line: boolean;
  label: "above" | "below" | "inside" | "none";
  x: number;
  y: number;
  w: number;
  h: number;
  margin: Sides;
  padding: Sides;
  /** Milliseconds until the sweep line reaches it. */
  delay: number;
};

const px = (sides: Sides) => sides.map((v) => `${v}px`).join(" ");

function sides(style: CSSStyleDeclaration, kind: "margin" | "padding"): Sides {
  const side = (at: string) => Math.max(parseFloat(style.getPropertyValue(`${kind}-${at}`)) || 0, 0);
  return [side("top"), side("right"), side("bottom"), side("left")];
}

/** Free space right above an element, in pixels, up to whatever comes before it on the page. */
function roomAbove(el: Element, top: number): number {
  let at: Element | null = el;
  while (at && !at.previousElementSibling) at = at.parentElement;
  const before = at?.previousElementSibling?.getBoundingClientRect();
  return before && before.height && before.bottom <= top + 1 ? top - before.bottom : Infinity;
}

const LABEL = 27; // the height of a label and its gap

/**
 * Draws the real margin, padding and content of everything marked data-box="name",
 * measured in the browser, in the inspector's colors.
 */
export function BoxLayer({ sweep }: { sweep: number }) {
  const layer = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const { breaks } = useBench();

  useLayoutEffect(() => {
    const root = layer.current?.parentElement;
    if (!root) return;
    const measure = () => {
      const origin = root.getBoundingClientRect();
      const found: Box[] = [];
      for (const el of root.querySelectorAll<HTMLElement>("[data-box]")) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || !el.checkVisibility()) continue;
        const style = getComputedStyle(el);
        const top = r.top - origin.top;
        found.push({
          name: el.dataset.box ?? "",
          hollow: el instanceof HTMLImageElement || el.querySelector("[data-box]") !== null,
          line: el.dataset.boxLine !== undefined,
          // A label never covers the text it measures, or the text above it.
          label:
            el.dataset.boxLine === "below"
              ? "below"
              : top < LABEL
                ? "inside"
                : roomAbove(el, r.top) < LABEL
                  ? "none"
                  : "above",
          x: r.left - origin.left,
          y: top,
          w: r.width,
          h: r.height,
          margin: sides(style, "margin"),
          padding: sides(style, "padding"),
          delay: Math.min(Math.max(r.top / innerHeight, 0), 1) * 900,
        });
      }
      setBoxes(found);
    };
    measure();
    // Sections change height when their results, pictures or fonts arrive.
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    return () => resize.disconnect();
  }, [breaks, sweep]);

  return (
    <div ref={layer} className="contents" aria-hidden="true" data-bench>
      <div className="boxes boxes-fill">
        {boxes.map(({ name, hollow, line, x, y, w, h, margin, padding, delay }, i) => (
          <div
            key={`${name}-${i}`}
            className="box"
            data-hollow={hollow}
            data-line={line}
            style={{ left: x, top: y, width: w, height: h, animationDelay: `${delay}ms` }}
          >
            <i className="box-margin" style={{ inset: px(margin.map((v) => -v) as Sides), borderWidth: px(margin) }} />
            <i className="box-padding" style={{ borderWidth: px(padding) }} />
            {!hollow && <i className="box-content" style={{ inset: px(padding) }} />}
          </div>
        ))}
      </div>
      <div className="boxes">
        {boxes.map(
          ({ name, label, x, y, w, h, delay }, i) =>
            label !== "none" && (
              <span
                key={`${name}-${i}`}
                className="box-name"
                data-at={label}
                data-name={name}
                style={{ left: x, top: label === "below" ? y + h : y, animationDelay: `${delay}ms` }}
              >
                {name} {Math.round(w)} × {Math.round(h)}
              </span>
            ),
        )}
      </div>
    </div>
  );
}
