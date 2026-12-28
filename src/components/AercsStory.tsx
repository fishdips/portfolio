"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { aercsTests, type Project } from "@/content/profile";
import { COLS, countAt, drawCases, drawScreen, LAST, ROWS, type CaseState } from "@/lib/scenes/aercs";
import { ExternalLink } from "./ExternalLink";

const { total, passedFirst, failedFirst } = aercsTests;

/**
 * The capstone, told the way it was made. While the text scrolls, one screen goes from
 * wireframe to finished app to tested. Without motion or script the real screenshot and
 * the final result are shown instead.
 */
export function AercsStory({ project }: { project: Project }) {
  const stepsRef = useRef<HTMLOListElement>(null);
  const screenRef = useRef<HTMLCanvasElement>(null);
  const casesRef = useRef<HTMLCanvasElement>(null);
  const pictureRef = useRef<HTMLImageElement>(null);
  const [count, setCount] = useState<Record<CaseState, number>>({ waiting: 0, pass: total, fail: 0 });
  const picture = project.pictures[0];

  useEffect(() => {
    const steps = stepsRef.current;
    const screen = screenRef.current;
    const cases = casesRef.current;
    const image = pictureRef.current;
    if (!steps || !screen || !cases || !image) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let at = -1;
    let goal = 0;
    let frame = 0;
    let last = 0;

    const draw = () => {
      drawScreen(screen, image, at);
      drawCases(cases, at);
      const now = countAt(at);
      setCount((old) => (old.pass === now.pass && old.fail === now.fail ? old : now));
    };

    // How many steps have passed the reading line, with the part of the current one.
    const measure = () => {
      if (still.matches) return LAST;
      // Phones: the screen is pinned on top, so people read lower down.
      const reading = innerHeight * (innerWidth < 1024 ? 0.86 : 0.62);
      let passed = 0;
      for (const step of steps.children) {
        const { top, height } = step.getBoundingClientRect();
        passed += Math.min(Math.max((reading - top) / height, 0), 1);
      }
      // The sketch has already begun when the screen comes into view, and each change
      // is done a little before its text scrolls away.
      return Math.min(Math.max(passed * 1.06, 0.45), LAST);
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      const next = Math.abs(goal - at) < 0.002 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 11));
      at = next;
      draw();
      frame = at === goal ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      goal = measure();
      if (at < 0 || still.matches) {
        at = goal;
        draw();
      } else if (!frame && goal !== at) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    let near = false;
    const scrolled = () => near && wake();
    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) wake();
      },
      { rootMargin: "50% 0px" },
    );
    watch.observe(steps);
    const redraw = () => at >= 0 && draw();
    const resize = new ResizeObserver(redraw);
    resize.observe(screen);
    image.addEventListener("load", redraw);
    addEventListener("scroll", scrolled, { passive: true });
    still.addEventListener("change", wake);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      resize.disconnect();
      image.removeEventListener("load", redraw);
      removeEventListener("scroll", scrolled);
      still.removeEventListener("change", wake);
    };
  }, []);

  return (
    <article id={project.slug} aria-labelledby="aercs-name" className="aercs wrap">
      <div className="aercs-stage">
        <ViewTransition name={`picture-${project.slug}`} share="morph" default="none">
          <div className="aercs-screen" data-stop="AERCS">
            {/* eslint-disable-next-line @next/next/no-img-element -- drawn onto the canvas piece by piece, so it needs its full size */}
            <img
              ref={pictureRef}
              src={picture.src}
              width={picture.width}
              height={picture.height}
              alt={picture.alt}
              loading="lazy"
            />
            <canvas ref={screenRef} aria-hidden="true" />
          </div>
        </ViewTransition>
        <div className="aercs-cases">
          <canvas ref={casesRef} aria-hidden="true" style={{ aspectRatio: `${COLS} / ${ROWS}` }} />
          <p
            className="display aercs-count"
            data-t="aercs-numbers"
            data-passed={passedFirst}
            data-failed={failedFirst}
            data-total={total}
          >
            {count.waiting === total ? total : count.pass}
            <span className="aercs-of">
              {count.waiting === total
                ? "test cases"
                : count.pass === total
                  ? `of ${total} passed`
                  : `passed, ${count.fail} failed`}
            </span>
          </p>
        </div>
      </div>

      <ol ref={stepsRef} className="aercs-steps">
        <li>
          <h3 id="aercs-name" className="display h-section" data-box="heading">
            {project.name}
          </h3>
          <p className="mt-5 text-lg">
            My capstone: one place for <span className="whitespace-nowrap">CIT-U</span> to keep its accreditation
            evidence for AACCUP and PACUCOA. I was the lead developer and did QA, and it began as wireframes that I
            drew.
          </p>
        </li>
        <li>
          <h4 className="aercs-step" data-box="heading">
            Then I built the first version
          </h4>
          <p>
            A React front end and a Spring Boot API with sign-in, five user roles and user management, and a database on
            Supabase. The team developed the system further, and this is how it looks today.
          </p>
        </li>
        <li>
          <h4 className="aercs-step" data-box="heading">
            Round one: {passedFirst} passed, {failedFirst} failed
          </h4>
          <p>
            I wrote the test cases for the Reference Evidence module and ran about half of the team&apos;s {total}{" "}
            cases.
          </p>
        </li>
        <li>
          <h4 className="aercs-step" data-box="heading">
            After fixes and a retest, all {total} pass
          </h4>
          <p className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
            <Link href={`/work/${project.slug}`} className="btn btn-solid">
              Read about AERCS
            </Link>
            {project.links.map((link) => (
              <ExternalLink key={link.href} href={link.href} className="link">
                {link.label}
              </ExternalLink>
            ))}
          </p>
          <p className="mt-6 text-[0.9375rem] text-soft">
            The totals are real. The screen shows sample data, and which squares fail is only for show.
          </p>
        </li>
      </ol>
    </article>
  );
}
