"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";

/**
 * A black square to drag. It is a slider underneath, so arrow keys, Home and End work too.
 * `toValue` turns the distance dragged, in pixels, into a new value from 0 to 1.
 */
export function Handle({
  label,
  value,
  valueText,
  toValue,
  onChange,
  className = "",
  children,
}: {
  label: string;
  value: number;
  valueText: string;
  toValue: (dx: number, dy: number, from: number) => number;
  onChange: (value: number) => void;
  className?: string;
  children?: React.ReactNode;
}) {
  const drag = useRef<{ x: number; y: number; from: number } | null>(null);

  const down = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    // A hand doesn't need the focus ring, but the arrow keys should carry on from here.
    e.currentTarget.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    drag.current = { x: e.clientX, y: e.clientY, from: value };
  };
  const move = (e: PointerEvent) => {
    const start = drag.current;
    if (start) onChange(toValue(e.clientX - start.x, e.clientY - start.y, start.from));
  };
  const up = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.2 : 0.05;
    const next = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      Home: 0,
      End: 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    onChange(next);
  };

  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      aria-valuetext={valueText}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      className={`handle ${className}`}
    >
      {children}
    </span>
  );
}
