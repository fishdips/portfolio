import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { projects, type Project } from "@/content/profile";
import { AercsStory } from "./AercsStory";
import { Approval } from "./Approval";
import { Discbar } from "./Discbar";
import { ExternalLink } from "./ExternalLink";
import { StoreWindow } from "./StoreWindow";
import { VaultCountdown } from "./VaultCountdown";

const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));

function Name({ project }: { project: Project }) {
  return (
    <h3 id={`${project.slug}-name`} className="title">
      {project.name}
    </h3>
  );
}

/** What it is, what I did, what it is made with. */
function About({ project, text = project.summary, role }: { project: Project; text?: string; role?: string }) {
  return (
    <div>
      <p className="lead">{text}</p>
      {role && <p className="mt-3">{role}</p>}
      <p className="mt-4 text-soft">
        {project.kind}. {project.stack.join(", ")}.
      </p>
    </div>
  );
}

function Actions({ project }: { project: Project }) {
  const live = project.links.find((link) => !link.href.includes("github.com"));
  const code = project.links.find((link) => link !== live);
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-3">
      {live && (
        <ExternalLink href={live.href} className="btn btn-solid">
          {live.label}
        </ExternalLink>
      )}
      <Link href={`/work/${project.slug}`} className="btn btn-line">
        Read about {project.name}
      </Link>
      {code && (
        <ExternalLink href={code.href} className="link">
          {code.label}
        </ExternalLink>
      )}
    </p>
  );
}

export function Projects() {
  const { vaulttech, discbar } = bySlug;
  const kape = bySlug["kape-kanto"];
  const gym = bySlug["gym-management"];

  return (
    <section id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="sr-only">
        Work
      </h2>
      <AercsStory project={bySlug.aercs} />

      <article id={vaulttech.slug} aria-labelledby="vaulttech-name" className="on-navy section">
        <div className="wrap">
          <div className="pair intro">
            <Name project={vaulttech} />
            <About project={vaulttech} />
            <Actions project={vaulttech} />
          </div>
          <ViewTransition name={`picture-${vaulttech.slug}`} share="morph" default="none">
            <div className="vault-shot shot">
              <Image
                src={vaulttech.pictures[0].src}
                width={vaulttech.pictures[0].width}
                height={vaulttech.pictures[0].height}
                alt={vaulttech.pictures[0].alt}
                sizes="(width >= 90rem) 83rem, 94vw"
              />
            </div>
          </ViewTransition>
          <VaultCountdown />
        </div>
      </article>

      <article id={discbar.slug} aria-labelledby="discbar-name" className="on-mist section">
        <div className="wrap pair items-center">
          <ViewTransition name={`picture-${discbar.slug}`} share="morph" default="none">
            <Discbar />
          </ViewTransition>
          <div className="grid gap-5 max-lg:order-first">
            <Name project={discbar} />
            <About
              project={discbar}
              text="A small Spotify remote I made for my own desktop and use every day. The cover art spins as a picture disc while music plays."
            />
            <Actions project={discbar} />
          </div>
        </div>
      </article>

      <article id={kape.slug} aria-labelledby="kape-kanto-name" className="section">
        <div className="wrap">
          <div className="pair intro">
            <Name project={kape} />
            <About project={kape} role={kape.myRole} />
            <Actions project={kape} />
          </div>
          <ViewTransition name={`picture-${kape.slug}`} share="morph" default="none">
            <div className="mt-[clamp(2.5rem,5vw,4.5rem)]">
              <StoreWindow alt={kape.pictures[0].alt} address="cubetech-store.vercel.app" />
            </div>
          </ViewTransition>
        </div>
      </article>

      <article id={gym.slug} aria-labelledby="gym-management-name" className="on-mist section">
        <div className="wrap pair items-center">
          <ViewTransition name={`picture-${gym.slug}`} share="morph" default="none">
            <div className="max-w-3xl">
              <Approval />
            </div>
          </ViewTransition>
          <div className="grid gap-5 max-lg:order-first">
            <h3 id="gym-management-name" className="title title-long">
              {gym.name}
            </h3>
            <About
              project={gym}
              text="A ServiceNow app for workout plans and payments, made with a team. I built its tables, its menu and this step: a manager signs off every payment."
            />
            <Actions project={gym} />
          </div>
        </div>
      </article>
    </section>
  );
}
