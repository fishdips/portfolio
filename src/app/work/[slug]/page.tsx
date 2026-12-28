import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { Approval } from "@/components/Approval";
import { AreaResults } from "@/components/bench/Results";
import { Cases } from "@/components/Cases";
import { Discbar } from "@/components/Discbar";
import { ExternalLink } from "@/components/ExternalLink";
import { aercsTests, projects } from "@/content/profile";
import { LAST } from "@/lib/scenes/aercs";

const find = (slug: string) => projects.find((project) => project.slug === slug);

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = find((await params).slug);
  if (!project) return {};
  const picture = project.pictures[0];
  return {
    title: project.name,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.name}: ${project.fullName}`,
      description: project.summary,
      url: `/work/${project.slug}`,
      ...(picture && {
        images: [{ url: picture.src, width: picture.width, height: picture.height, alt: picture.alt }],
      }),
    },
  };
}

const { total, passedFirst, failedFirst } = aercsTests;

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  // discbar opens with the player itself, so all of its pictures come later.
  const cover = slug === "discbar" ? undefined : project.pictures[0];
  const more = cover ? project.pictures.slice(1) : project.pictures;

  return (
    <article>
      <header className={`field field-${project.field}`} data-box="header">
        <div className="wrap pb-[clamp(2rem,4vw,3.5rem)] pt-[clamp(2.5rem,6vw,5rem)]">
          <h1 className="display text-[clamp(min(3rem,11.5vw),9vw,8rem)]" data-box="heading">
            <span className="inline-block" data-stop="" data-stop-gap="6">
              {project.name}
            </span>
          </h1>
          <div className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="max-w-2xl text-[clamp(1.25rem,1.8vw,1.625rem)] font-medium leading-snug" data-box="text">
                {/* The school's short name never breaks at its hyphen. */}
                {project.summary.split(/(CIT-U)/).map((part, i) =>
                  part === "CIT-U" ? (
                    <span key={i} className="whitespace-nowrap">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </p>
              {project.links.length > 0 && (
                <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {project.links.map((link, i) => (
                    <ExternalLink key={link.href} href={link.href} className={i ? "link" : "btn btn-solid"}>
                      {link.label}
                    </ExternalLink>
                  ))}
                </p>
              )}
            </div>
            <dl className="grid content-start gap-4 border-t-2 border-ink pt-4">
              {[
                ["Kind", project.kind],
                ["My role", project.role],
                ["Built with", project.stack.join(", ")],
              ].map(([term, value]) => (
                <div key={term} className="flex flex-wrap gap-x-4">
                  <dt className="w-28 font-bold">{term}</dt>
                  <dd className="min-w-[min(100%,9rem)] flex-1">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      <div className="wrap py-[clamp(2.5rem,6vw,5rem)]">
        {cover && (
          <figure>
            <ViewTransition name={`picture-${project.slug}`} share="morph" default="none">
              <div data-stop={project.name}>
                <Image
                  src={cover.src}
                  width={cover.width}
                  height={cover.height}
                  alt={cover.alt}
                  sizes="(width >= 90rem) 84rem, 94vw"
                  className="h-auto w-full border-2 border-ink"
                  preload
                  data-box="screenshot"
                />
              </div>
            </ViewTransition>
            <figcaption className="mt-3">{cover.caption}</figcaption>
          </figure>
        )}
        {project.slug === "discbar" && (
          <figure>
            <ViewTransition name={`picture-${project.slug}`} share="morph" default="none">
              <div className="field field-sky border-2 border-ink">
                <Discbar />
              </div>
            </ViewTransition>
            <figcaption className="mt-3">
              Redrawn dot for dot from the app, at its real size of 320 × 134 pixels. Press play, or drag it anywhere.
            </figcaption>
          </figure>
        )}
        {project.slug === "gym-management" && (
          <div className="max-w-2xl">
            <ViewTransition name={`picture-${project.slug}`} share="morph" default="none">
              <div data-box="table" data-stop="Payments">
                <Approval />
              </div>
            </ViewTransition>
            <p className="mt-4">A small copy of the approval step, to try here. The real one runs on ServiceNow.</p>
          </div>
        )}

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-x-16 gap-y-12 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="what">
            <h2 id="what" className="text-3xl font-extrabold" data-box="heading">
              What it does
            </h2>
            <div className="mt-5 grid max-w-2xl gap-4 text-lg">
              {project.about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
          <section aria-labelledby="part">
            <h2 id="part" className="text-3xl font-extrabold" data-box="heading">
              My part
            </h2>
            <p className="mt-5 text-lg">{project.myRole}</p>
          </section>
        </div>

        {project.slug === "aercs" && (
          <section aria-labelledby="tests" className="mt-[clamp(3rem,6vw,5rem)]">
            <h2 id="tests" className="text-3xl font-extrabold" data-box="heading">
              Two rounds of testing
            </h2>
            <p className="mt-5 max-w-2xl text-lg">
              As the team&apos;s software QA, I wrote the test cases for the Reference Evidence module and ran about
              half of the team&apos;s {total} cases.
            </p>
            <div
              className="mt-8 grid gap-10 md:grid-cols-2"
              data-t="aercs-numbers"
              data-passed={passedFirst}
              data-failed={failedFirst}
              data-total={total}
            >
              <figure>
                <Cases
                  at={3}
                  label={`${total} squares, one per test case: ${passedFirst} ticks and ${failedFirst} crosses.`}
                />
                <figcaption className="mt-3 text-xl font-bold">
                  Round one: {passedFirst} passed, {failedFirst} failed
                </figcaption>
              </figure>
              <figure>
                <Cases at={LAST} label={`${total} squares, all ticks.`} />
                <figcaption className="mt-3 text-xl font-bold">After fixes and a retest: all {total} passed</figcaption>
              </figure>
            </div>
            <p className="mt-4 text-soft">The totals are real. Which squares fail is only for show.</p>
          </section>
        )}

        {project.points.length > 0 && (
          <section aria-labelledby="work-done" className="mt-[clamp(3rem,6vw,5rem)]">
            <h2 id="work-done" className="text-3xl font-extrabold" data-box="heading">
              In detail
            </h2>
            <ul className="mt-5 grid gap-x-16 md:grid-cols-2">
              {project.points.map((point) => (
                <li key={point} className="border-t-2 border-ink py-4">
                  {point}
                </li>
              ))}
            </ul>
          </section>
        )}

        {more.length > 0 && (
          <div className="mt-[clamp(3rem,6vw,5rem)] grid items-start gap-10 md:grid-cols-2">
            {more.map((picture) => (
              <figure key={picture.src} className={picture.height > picture.width ? "max-w-80" : ""}>
                <div data-stop="">
                  <Image
                    src={picture.src}
                    width={picture.width}
                    height={picture.height}
                    alt={picture.alt}
                    sizes="(width >= 48rem) 45vw, 94vw"
                    className="h-auto w-full border-2 border-ink"
                    data-box="screenshot"
                  />
                </div>
                <figcaption className="mt-3">{picture.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}
        <AreaResults area="work" className="mt-14" />
        <AreaResults area="page" className="mt-4" />
      </div>

      <nav aria-label="More projects" className={`field field-${next.field}`}>
        <Link href={`/work/${next.slug}`} className="wrap group block py-[clamp(2rem,5vw,4rem)]">
          <span className="display h-section inline-block" data-stop="" data-stop-gap="10">
            Next: <span className="underline-offset-8 group-hover:underline">{next.name}</span>
          </span>
        </Link>
      </nav>
    </article>
  );
}
