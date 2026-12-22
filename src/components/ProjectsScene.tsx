"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/content/profile";
import { DotField, loop } from "@/lib/dots/field";
import { BOX, place, type Motion, type ShapeName } from "@/lib/dots/shapes";
import { DotFigure } from "./DotFigure";
import { ProjectVisual } from "./ProjectVisual";

const motionQuery = "(prefers-reduced-motion: reduce)";
const watchMotion = (changed: () => void) => {
  const query = matchMedia(motionQuery);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/**
 * Signature moment: the hero's 162 test-case dots rearrange into a picture of
 * each project as you scroll. The text is an ordinary list in normal page flow;
 * only the dots stay pinned beside it. With reduced motion or no JavaScript,
 * every project shows its finished picture instead.
 */
export function ProjectsScene({ projects }: { projects: Project[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Project | null>(null);
  // Server and first render: false, so the plain version is what's in the HTML.
  const live = useSyncExternalStore(
    watchMotion,
    () => !matchMedia(motionQuery).matches,
    () => false,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const list = listRef.current;
    if (!live || !canvas || !list) return;

    const field = new DotField(canvas, BOX);
    const items = [...list.children] as HTMLElement[];
    const motion: Motion = { p: 0, turn: 0, force: 0 };
    let shape: ShapeName = "grid";
    let goal = 0; // where `p` is heading
    let spin = 0; // record speed, radians per second
    let lastY = scrollY;

    // Which project is in the middle of the screen, and how far through it are we?
    const measure = () => {
      const middle = innerHeight / 2;
      let next: ShapeName = "grid";
      goal = 0;
      items.forEach((item, i) => {
        const { top, height } = item.getBoundingClientRect();
        const t = (middle - top) / height;
        if (t < 0) return;
        next = projects[i].shape;
        // The picture is finished by the time its text reaches the middle.
        goal = Math.min(Math.max((t - 0.03) / 0.4, 0), 1);
      });
      if (next !== shape) {
        shape = next;
        motion.p = goal;
        // Sweep across like a display refreshing, instead of all at once.
        field.retarget((i) => ((i % 144) / 144) * 0.22);
      }
    };

    const run = loop((dt) => {
      motion.p += (goal - motion.p) * (1 - Math.exp(-dt * 12));
      if (Math.abs(goal - motion.p) < 0.001) motion.p = goal;
      // The record coasts to a stop after you stop scrolling.
      motion.turn += spin * dt;
      spin *= Math.exp(-dt * 1.7);
      if (Math.abs(spin) < 0.03) spin = 0;
      const force = Math.min(Math.abs(spin) / 9, 1);
      motion.force += (force - motion.force) * (1 - Math.exp(-dt * 8));
      const moving = field.step(dt, (i) => place(shape, i, motion));
      field.draw();
      return moving || motion.p !== goal || (shape === "record" && spin !== 0);
    });

    const scrolled = () => {
      const moved = scrollY - lastY;
      lastY = scrollY;
      measure();
      // Scrolling is the hand on the record: down plays it forward, up scratches it back.
      if (shape === "record") spin = Math.min(Math.max(spin + moved * 0.035, -14), 14);
      else spin = 0;
      if (near) run.wake();
    };

    let near = false;
    const watch = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) scrolled();
      else run.stop();
    });
    watch.observe(list);
    addEventListener("scroll", scrolled, { passive: true });
    const resize = new ResizeObserver(scrolled);
    resize.observe(canvas);

    return () => {
      run.stop();
      watch.disconnect();
      resize.disconnect();
      removeEventListener("scroll", scrolled);
    };
  }, [live, projects]);

  const open = (project: Project) => {
    // Render first, so the close button exists and can take focus. Left alone,
    // the browser would focus the scrolling panel instead.
    flushSync(() => setActive(project));
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector<HTMLButtonElement>("[data-close]")?.focus();
  };
  const close = () => dialogRef.current?.close();

  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-6 pt-24">
        <p className="label">Selected work</p>
        <h2 id="work-title" className="display mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">
          From capstone to my own desktop.
        </h2>
        <nav aria-label="Projects" className="mt-6">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-sm">
            {projects.map((project) => (
              <li key={project.slug}>
                <a href={`#${project.slug}`} className="inline-block py-1.5 text-muted hover:text-pass">
                  {project.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative mx-auto max-w-6xl px-6">
        {live && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 lg:px-6">
            <div className="dot-stage sticky top-16 grid place-items-center">
              <canvas ref={canvasRef} className="size-full" />
            </div>
          </div>
        )}

        <ol ref={listRef}>
          {projects.map((project) => (
            <li key={project.slug} id={project.slug} className="project-step">
              <div className="project-figure grid place-items-center">
                <DotFigure shape={project.shape} className={`size-full ${live ? "invisible" : ""}`} />
              </div>
              <div className="py-10 lg:py-0">
                <p className="label">{project.kind}</p>
                <h3 className="display mt-3 text-4xl font-bold sm:text-5xl">{project.name}</h3>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{project.summary}</p>
                <p className="mt-5 text-sm font-semibold">{project.role}</p>
                <ul className="mt-4 flex max-w-md flex-wrap gap-1.5" aria-label="Built with">
                  {project.stack.map((s) => (
                    <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-xs">
                      {s}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => open(project)}
                  className="m-press project-more mt-8 rounded-full border border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-paper"
                >
                  Read more<span className="sr-only"> about {project.name}</span>
                </button>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="project-title"
        className="m-dialog m-auto w-[min(92vw,640px)] max-h-[88dvh] rounded-xl bg-transparent p-0 text-ink"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {active && (
          <article className="max-h-[88dvh] overflow-y-auto rounded-xl border border-line bg-card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="label">
                  {active.kind}
                  {` · ${active.role}`}
                </p>
                <h3 id="project-title" className="display mt-3 text-4xl font-bold">
                  {active.name}
                </h3>
                <p className="mt-2 text-muted">{active.fullName}</p>
              </div>
              <button
                type="button"
                onClick={close}
                className="m-press -mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full hover:bg-paper"
                aria-label="Close project details"
                data-close
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className="mt-5 leading-relaxed">{active.summary}</p>
            <div className="mt-6 rounded-lg bg-paper p-5">
              <ProjectVisual kind={active.visual} />
            </div>
            <h4 className="label mt-7">About the project</h4>
            <div className="mt-3 grid gap-3 leading-relaxed">
              {active.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <h4 className="label mt-7">My role</h4>
            <p className="mt-3 leading-relaxed">
              <span className="font-semibold">{active.role}.</span> {active.myRole}
            </p>
            <h4 className="label mt-7">What I did</h4>
            <ul className="mt-3 grid gap-2.5">
              {active.points.map((point) => (
                <li key={point} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 rounded-full bg-pass" />
                  {point}
                </li>
              ))}
            </ul>
            <h4 className="label mt-7">Built with</h4>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {active.stack.map((s) => (
                <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-xs">
                  {s}
                </li>
              ))}
            </ul>
          </article>
        )}
      </dialog>
    </section>
  );
}
