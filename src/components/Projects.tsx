import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "@/content/profile";
import { AercsStory } from "./AercsStory";
import { Approval } from "./Approval";
import { AreaResults } from "./bench/Results";
import { Discbar } from "./Discbar";
import { ExternalLink } from "./ExternalLink";

const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));

function Actions({ project }: { project: Project }) {
  const live = project.links.find((link) => !link.href.includes("github.com"));
  const code = project.links.find((link) => link !== live);
  return (
    <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      {live && (
        <ExternalLink href={live.href} className="btn btn-solid">
          {live.label}
        </ExternalLink>
      )}
      <Link
        href={`/work/${project.slug}`}
        className={live ? "link" : "btn btn-solid"}
        data-box={live ? undefined : "button"}
      >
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

function Name({ project, className = "" }: { project: Project; className?: string }) {
  return (
    <h3 id={`${project.slug}-name`} className={`display h-section ${className}`} data-box="heading">
      {project.name}
    </h3>
  );
}

/** Role and tools in one plain line. */
function Facts({ project }: { project: Project }) {
  return (
    <p className="mt-4 font-semibold">
      {project.kind}. {project.stack.join(", ")}.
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
      <div className="wrap">
        <AreaResults area="work" className="mt-6" />
      </div>
      <AercsStory project={bySlug.aercs} />

      <article id={vaulttech.slug} aria-labelledby="vaulttech-name" className="field vault" data-box="VaultTech">
        <div className="vault-text">
          <Name project={vaulttech} />
          <p className="mt-5 max-w-lg text-lg" data-box="text">
            {vaulttech.summary}
          </p>
          <Facts project={vaulttech} />
          <Actions project={vaulttech} />
        </div>
        <figure className="vault-shot">
          <Image
            src={vaulttech.pictures[0].src}
            width={vaulttech.pictures[0].width}
            height={vaulttech.pictures[0].height}
            alt={vaulttech.pictures[0].alt}
            sizes="(width >= 64rem) 62vw, 100vw"
            data-box="screenshot"
          />
        </figure>
      </article>

      <article id={discbar.slug} aria-labelledby="discbar-name" className="field disc-field" data-box="discbar">
        <div className="wrap disc-layout">
          <div>
            <Name project={discbar} />
            <p className="mt-5 max-w-md text-lg" data-box="text">
              A small Spotify remote I made for my own desktop and use every day. This is its real size. Press play, or
              put it anywhere you like: it stays where you leave it.
            </p>
            <Facts project={discbar} />
            <Actions project={discbar} />
          </div>
          <Discbar />
        </div>
      </article>

      <article id={kape.slug} aria-labelledby="kape-kanto-name" className="field kape" data-box="Kapé Kanto">
        <div className="wrap kape-layout">
          <div className="kape-shots">
            <Image
              src={kape.pictures[0].src}
              width={kape.pictures[0].width}
              height={kape.pictures[0].height}
              alt={kape.pictures[0].alt}
              sizes="(width >= 64rem) 58vw, 92vw"
              className="kape-wide"
              data-box="screenshot"
            />
            <Image
              src={kape.pictures[2].src}
              width={kape.pictures[2].width}
              height={kape.pictures[2].height}
              alt={kape.pictures[2].alt}
              sizes="(width >= 64rem) 16vw, 30vw"
              className="kape-phone"
            />
          </div>
          <div className="kape-text">
            <Name project={kape} />
            <div>
              <p className="text-lg" data-box="text">
                {kape.summary}
              </p>
              <p className="mt-3">{kape.myRole}</p>
              <Actions project={kape} />
            </div>
          </div>
        </div>
      </article>

      <article id={gym.slug} aria-labelledby="gym-management-name" className="wrap gym">
        <div>
          <h3 id="gym-management-name" className="display text-[clamp(min(2rem,10vw),4vw,3.25rem)]" data-box="heading">
            {gym.name}
          </h3>
          <p className="mt-4 max-w-lg text-lg">
            A ServiceNow app for workout plans and payments, made with a team. I built its tables, its menu and this
            step: a manager signs off every payment.
          </p>
          <Actions project={gym} />
        </div>
        <div data-box="table">
          <Approval />
        </div>
      </article>
    </section>
  );
}
