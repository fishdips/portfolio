"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/content/profile";
import { canMorph, morph, reducedMotion, scene } from "@/lib/motion";
import { ProjectVisual } from "./ProjectVisual";

/**
 * Signature moment: scrolling down moves the row of projects across the
 * screen (ui-motion "sideways"). Each card opens a detail dialog that grows
 * out of it ("shared"). With reduced motion or no JavaScript, it is a plain
 * row you swipe sideways.
 */
export function ProjectsScene({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Project | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const row = rowRef.current;
    if (!section || !row || reducedMotion()) return;

    // The scene is as tall as one screen plus the row's extra width, so the
    // row moves at the same speed as the hand scrolls.
    const fit = () => {
      const pin = section.querySelector<HTMLElement>(".m-pin");
      const extra = Math.max(0, row.offsetWidth - (pin?.clientWidth ?? innerWidth));
      section.style.setProperty("--m-length", `${Math.round(innerHeight + extra)}px`);
    };
    setLive(true);
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(row);
    addEventListener("resize", fit);

    const total = projects.length;
    const stop = scene(section, (p) => {
      if (countRef.current) {
        const n = Math.min(total, Math.floor(p * total) + 1);
        countRef.current.textContent = `${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      }
    });
    return () => {
      stop();
      resize.disconnect();
      removeEventListener("resize", fit);
    };
  }, [projects.length]);

  // Keyboard users: when a card gets focus, scroll the page so that card is
  // on screen, instead of focusing something hidden off to the side.
  const reveal = (card: HTMLElement) => {
    const section = sectionRef.current;
    const row = rowRef.current;
    if (!live || !section || !row) return;
    const pinWidth = row.parentElement?.clientWidth ?? innerWidth;
    const span = row.offsetWidth - pinWidth;
    if (span <= 0) return;
    const p = Math.min(Math.max((card.offsetLeft + card.offsetWidth / 2 - pinWidth / 2) / span, 0), 1);
    const travel = section.offsetHeight - innerHeight;
    const top = section.getBoundingClientRect().top + scrollY + p * travel;
    if (Math.abs(top - scrollY) > 4) scrollTo({ top, behavior: "instant" });
  };

  const open = (project: Project, surface: HTMLElement) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (canMorph()) dialog.dataset.morph = "";
    morph(
      surface,
      () => {
        flushSync(() => setActive(project));
        dialog.showModal();
        // Start keyboard focus on the close button (React's autoFocus runs before the dialog opens).
        dialog.querySelector<HTMLButtonElement>("[data-close]")?.focus();
      },
      () => dialog.querySelector<HTMLElement>("[data-shared]"),
    ).finally(() => delete dialog.dataset.morph);
  };

  const close = () => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    const panel = dialog.querySelector<HTMLElement>("[data-shared]");
    const card = active && document.getElementById(`card-${active.slug}`);
    if (!panel || !card || !canMorph()) return dialog.close();
    dialog.dataset.morph = "";
    morph(
      panel,
      () => dialog.close(),
      () => card,
    ).finally(() => delete dialog.dataset.morph);
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="work-title"
      className={`m-scene m-sideways border-t border-line ${live ? "is-live" : ""}`}
    >
      <div className="m-pin pt-16">
        <div className="mx-auto mb-6 flex w-full max-w-6xl items-end justify-between gap-6 px-[6vw] sm:mb-8 lg:px-6">
          <div>
            <p className="label">Selected work</p>
            <h2 id="work-title" className="display mt-3 text-3xl font-bold sm:text-5xl">
              From capstone to my own desktop.
            </h2>
          </div>
          <span ref={countRef} aria-hidden="true" className="label hidden shrink-0 tabular-nums sm:block">
            {live ? `01 / ${String(projects.length).padStart(2, "0")}` : ""}
          </span>
        </div>

        <div ref={rowRef} className="m-sideways-row" role="list" aria-label="Projects">
          {projects.map((project) => (
            <div key={project.slug} role="listitem" className="w-[min(82vw,400px)] flex-none">
              <button
                type="button"
                className="m-card m-press block h-full w-full text-left"
                aria-haspopup="dialog"
                onFocus={(e) => reveal(e.currentTarget)}
                onClick={(e) => open(project, e.currentTarget.querySelector<HTMLElement>(".m-card-surface")!)}
              >
                <div
                  id={`card-${project.slug}`}
                  className="m-card-surface flex h-full flex-col gap-5 rounded-xl border border-line bg-card p-5 sm:p-6"
                >
                  <div>
                    <p className="label">{project.kind}</p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight">{project.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>
                  </div>
                  <div className="card-visual rounded-lg bg-paper p-4">
                    <ProjectVisual kind={project.visual} />
                  </div>
                  <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
                    {project.stack.map((s) => (
                      <li key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px]">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto text-sm font-semibold text-pass">
                    Read more<span aria-hidden="true"> →</span>
                  </span>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="project-title"
        className="m-dialog m-auto w-[min(92vw,640px)] max-h-[88dvh] rounded-xl bg-transparent p-0 text-ink backdrop:backdrop-blur-[2px]"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onClose={() => setActive(null)}
      >
        {active && (
          <article
            data-shared
            className="max-h-[88dvh] overflow-y-auto rounded-xl border border-line bg-card p-6 sm:p-8"
          >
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
                  <span aria-hidden="true" className="mt-2.5 h-px w-3 bg-pass" />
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
