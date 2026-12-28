"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { stretchFor } from "@/lib/bench/measure";
import { useBench } from "./bench/Bench";
import { Handle } from "./bench/Handle";
import { OpeningResults } from "./bench/Results";

/**
 * The first screen is one real box: navy margin, blue border, lighter padding, sky blue content.
 * While something in it is broken, its border turns red.
 * Visitors can pull its headline apart, fade its intro and shrink its work button, and the
 * page's own checks notice. The resume button can't be broken.
 */
export function Opening() {
  const { breaks, setBreak, results } = useBench();
  const failing = (id: string) => (results.get(id)?.pass === false ? "" : undefined);
  const broken = ["headline-fits", "intro-contrast", "button-size"].some((id) => failing(id) === "");
  const boxRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const [rest, setRest] = useState(320); // the word's width when nobody has pulled it
  const [room, setRoom] = useState(1); // how much of its own width it can grow, up to the edge of the window
  const [travel, setTravel] = useState(300); // how far a hand can drag it from there
  const whole = breaks.stretch === 0;

  useEffect(() => {
    const box = boxRef.current;
    const word = wordRef.current;
    if (!box || !word || !whole) return;
    const measure = () => {
      const { left, right, width } = word.getBoundingClientRect();
      const edge = document.documentElement.clientWidth * 0.985 - 14; // the handle stays in reach
      setRest(width);
      setRoom(Math.max((edge - left) / width - 1, 0.1));
      setTravel(Math.max(edge - right, 40));
    };
    const resize = new ResizeObserver(measure);
    resize.observe(box);
    void document.fonts.ready.then(measure);
    return () => resize.disconnect();
  }, [whole]);

  const ratio = 1 + breaks.stretch * room;
  const { width, scale } = stretchFor(ratio);
  const size = 1 - breaks.shrink * 0.65;
  const percent = (v: number) => `${Math.round(v * 100)}%`;

  return (
    <section id="top" aria-labelledby="headline" className="opening" data-broken={broken || undefined}>
      <div className="opening-frame">
        <div ref={boxRef} className="opening-box" data-t="opening-box">
          <h1 id="headline" className="display opening-headline">
            {profile.headline.start}{" "}
            {/* Keeps the word's place while it's pulled, so the lines never rewrap under the hand. */}
            <span className="inline-block" style={whole ? undefined : { width: rest }}>
              <span
                ref={wordRef}
                className="grab"
                data-stop=""
                data-stop-gap="0"
                data-failing={failing("headline-fits")}
                data-t="break-it"
                data-box="word"
                data-box-line="below"
                data-did={whole ? undefined : `Pulled “${profile.headline.grab}” to ${percent(ratio)} of its width.`}
                style={{ fontStretch: `${width}%`, fontSize: `${scale}em` }}
              >
                {profile.headline.grab}
                <Handle
                  label={`Pull “${profile.headline.grab}” apart`}
                  value={breaks.stretch}
                  valueText={`${percent(ratio)} of its width`}
                  toValue={(dx, _dy, from) => from + dx / (travel * 0.7)}
                  onChange={(v) => setBreak("stretch", v)}
                  className="-bottom-2 -right-2"
                >
                  {whole && <span className="handle-tip drag-me">Drag me</span>}
                </Handle>
              </span>
            </span>
          </h1>

          <div className="opening-rows">
            <div>
              <p
                className="opening-intro"
                data-t="intro"
                data-box="intro"
                data-box-line=""
                data-did={breaks.fade ? `Faded the intro by ${percent(breaks.fade)}.` : undefined}
                style={{
                  color: `color-mix(in srgb, var(--color-ink), var(--color-sky) ${breaks.fade * 94}%)`,
                }}
              >
                {profile.intro}
                <Handle
                  label="Fade the intro"
                  value={breaks.fade}
                  valueText={`${percent(breaks.fade)} faded`}
                  toValue={(dx, _dy, from) => from - dx / 260}
                  onChange={(v) => setBreak("fade", v)}
                  className="handle-extra -bottom-2 -right-2"
                />
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="work-slot">
                  <span className="relative inline-flex">
                    <a
                      href="#work"
                      className="btn btn-solid"
                      data-t="work-button"
                      data-box="button"
                      data-box-line=""
                      data-did={breaks.shrink ? `Shrank the button to ${percent(size)} of its size.` : undefined}
                      style={
                        breaks.shrink
                          ? {
                              minHeight: `${3.25 * size}rem`,
                              padding: `${0.75 * size}rem ${1.5 * size}rem`,
                              fontSize: `${size}em`,
                            }
                          : undefined
                      }
                    >
                      See my work
                    </a>
                    <Handle
                      label="Shrink the work button"
                      value={breaks.shrink}
                      valueText={`${percent(size)} of its size`}
                      toValue={(dx, dy, from) => from - (dx + dy) / 130}
                      onChange={(v) => setBreak("shrink", v)}
                      className="handle-extra -bottom-2 -right-2"
                    />
                  </span>
                </span>
                <a href={profile.resume} download className="btn btn-line">
                  <span>
                    <span className="max-sm:sr-only">Download </span>
                    <span className="inline-block max-sm:first-letter:uppercase">resume</span>
                  </span>
                </a>
              </div>
            </div>
            <OpeningResults />
          </div>
        </div>
      </div>
    </section>
  );
}
