"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { aercsTests, type Project } from "@/content/profile";
import { drawCases, drawScreen, LAST, stepAt, timeline } from "@/lib/scenes/aercs";
import { follow } from "@/lib/scroll";
import { ExternalLink } from "./ExternalLink";

const { total, passedFirst, failedFirst } = aercsTests;

/** The same condition as in scenes.css. Without it, the finished screen and all of the text are simply there. */
const LIVE = "(prefers-reduced-motion: no-preference) and (scripting: enabled)";

/**
 * The capstone, told the way it was made. The screen stays in place while you scroll and goes from
 * wireframe to finished app to tested, and the text next to it changes along.
 */
export function AercsStory({ project }: { project: Project }) {
  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLCanvasElement>(null);
  const casesRef = useRef<HTMLCanvasElement>(null);
  const pictureRef = useRef<HTMLImageElement>(null);
  const [step, setStep] = useState(0);
  const picture = project.pictures[0];

  useEffect(() => {
    const story = storyRef.current;
    const stage = stageRef.current;
    const screen = screenRef.current;
    const cases = casesRef.current;
    const image = pictureRef.current;
    if (!story || !stage || !screen || !cases || !image) return;

    const live = matchMedia(LIVE);
    let shown = 0;
    const draw = (at: number) => {
      shown = at;
      drawScreen(screen, image, at);
      drawCases(cases, at);
      setStep(stepAt(at));
    };

    const goal = () => {
      if (!live.matches || story.dataset.flow === "list") return LAST;
      const travel = story.offsetHeight - stage.offsetHeight;
      const passed = parseFloat(getComputedStyle(stage).top) - story.getBoundingClientRect().top;
      return timeline(passed / travel);
    };

    // Very large text or a very low window: then the text is a list under the screen instead.
    const fit = () => {
      story.dataset.flow = "stage";
      if (stage.scrollHeight > stage.clientHeight + 1) story.dataset.flow = "list";
    };
    fit();

    const first = goal();
    const stop = follow(story, {
      goal,
      draw,
      // The wireframe draws itself once, at its own pace. After that the scroll decides.
      start: first > 1 ? first : 0,
      next: (at, to, dt) => {
        if (at < 1) return Math.min(at + dt / 1.5, 1);
        return Math.abs(to - at) < 0.001 ? to : at + (to - at) * (1 - Math.exp(-dt * 11));
      },
    });
    const redraw = () => draw(shown);
    const resize = new ResizeObserver(() => {
      fit();
      redraw();
    });
    resize.observe(screen);
    image.addEventListener("load", redraw);
    return () => {
      stop();
      resize.disconnect();
      image.removeEventListener("load", redraw);
    };
  }, []);

  return (
    <article ref={storyRef} id={project.slug} aria-labelledby="aercs-name" className="aercs">
      <div ref={stageRef} className="aercs-stage">
        <div className="wrap pair items-center">
          <div className="aercs-picture">
            <ViewTransition name={`picture-${project.slug}`} share="morph" default="none">
              <div className="aercs-screen shot">
                {/* eslint-disable-next-line @next/next/no-img-element -- drawn onto the canvas piece by piece, so it needs its full size */}
                <img
                  ref={pictureRef}
                  src={picture.src}
                  width={picture.width}
                  height={picture.height}
                  alt={picture.alt}
                />
                <canvas ref={screenRef} aria-hidden="true" />
              </div>
            </ViewTransition>
            <canvas ref={casesRef} aria-hidden="true" className="aercs-cases" />
          </div>

          <div>
            <div className="aercs-steps">
              <div className="aercs-step" data-on={step === 0}>
                <h3 id="aercs-name" className="title">
                  {project.name}
                </h3>
                <p className="lead mt-4">
                  My capstone: one place for <span className="whitespace-nowrap">CIT-U</span> to keep its accreditation
                  evidence for AACCUP and PACUCOA. I was the lead developer and did QA, and it began as wireframes that
                  I drew.
                </p>
              </div>
              <div className="aercs-step" data-on={step === 1}>
                <h4 className="subtitle">Then I built the first version</h4>
                <p className="lead mt-4">
                  A React front end and a Spring Boot API with sign-in, five user roles and user management, and a
                  database on Supabase. The team developed the system further, and this is how it looks today.
                </p>
              </div>
              <div className="aercs-step" data-on={step === 2}>
                <h4 className="subtitle">
                  Round one of testing: {passedFirst} passed, {failedFirst} failed
                </h4>
                <p className="lead mt-4">
                  I wrote the test cases for the Reference Evidence module and ran about half of the team&apos;s {total}{" "}
                  cases.
                </p>
              </div>
              <div className="aercs-step" data-on={step === 3}>
                <h4 className="subtitle">After fixes and a retest, all {total} passed</h4>
                <p className="mt-4 text-soft">
                  The totals are real. The screen shows sample data, and which squares fail is only for show.
                </p>
              </div>
            </div>
            <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={`/work/${project.slug}`} className="btn btn-line">
                Read about AERCS
              </Link>
              {project.links.map((link) => (
                <ExternalLink key={link.href} href={link.href} className="link">
                  {link.label}
                </ExternalLink>
              ))}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
