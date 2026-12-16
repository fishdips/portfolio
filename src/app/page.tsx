import { connection } from "next/server";
import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";
import { HeroCard } from "@/components/HeroCard";
import { ProjectsScene } from "@/components/ProjectsScene";
import { SkillTabs } from "@/components/SkillTabs";
import { certifications, education, profile, projects, skillGroups } from "@/content/profile";

const nav = [
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#certifications", label: "Certifications" },
  { href: "#contact", label: "Contact" },
];

/** Opens in a new tab without giving that tab access to this one. */
function ExternalLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Headline split by word, rendered on the server so it's never blank (ui-motion "words"). */
function RisingWords({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="m-word">
        <span style={{ "--i": i } as React.CSSProperties}>{word}</span>
      </span>{" "}
    </span>
  ));
}

export default async function Home() {
  // Render per request: the strict CSP gives every response a fresh nonce.
  await connection();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <a href="#top" className="font-mono text-sm font-semibold tracking-tight">
            jayz<span className="text-pass">.olimba</span>
          </a>
          <nav aria-label="Sections">
            <ul className="flex gap-1 text-sm sm:gap-2">
              {nav.map((item) => (
                <li key={item.href} className={item.href === "#certifications" ? "hidden md:block" : ""}>
                  <a href={item.href} className="rounded-full px-2.5 py-2 text-muted hover:text-ink sm:px-3">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section
          id="top"
          className="mx-auto grid max-w-6xl gap-12 px-6 pb-20 pt-16 sm:pt-24 lg:grid-cols-[1.4fr_1fr] lg:items-end"
        >
          <div>
            <p className="label">
              {profile.name} · {profile.location}
            </p>
            <h1 className="display mt-6 text-[clamp(2.75rem,8vw,6.25rem)] font-extrabold">
              <RisingWords text={profile.headline} />
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">{profile.intro}</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="m-press rounded-full bg-ink px-6 py-3.5 font-semibold text-paper hover:bg-pass"
              >
                See my work
              </a>
              <a
                href={profile.resume}
                download
                className="m-press inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3.5 font-semibold hover:bg-ink hover:text-paper"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path
                    d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Download resume
                <span className="font-mono text-xs font-normal opacity-60">PDF</span>
              </a>
            </div>
            <p className="mt-6 text-sm text-muted">
              Or email me at{" "}
              <a
                href={`mailto:${profile.email}`}
                className="font-semibold text-ink underline-offset-4 hover:text-pass hover:underline"
              >
                {profile.email}
              </a>
            </p>
          </div>

          {/* A real number from the capstone, shown the way a QA report would. Leans toward the mouse. */}
          <HeroCard />
        </section>

        <ProjectsScene projects={projects} />

        {/* Skills */}
        <section id="skills" aria-labelledby="skills-title" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <p className="label">Skills</p>
            <h2 id="skills-title" className="display mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">
              What I build with, test with and break things with.
            </h2>
            <div className="mt-12">
              <SkillTabs groups={skillGroups} />
            </div>
          </div>
        </section>

        {/* Certifications + education */}
        <section id="certifications" aria-labelledby="certs-title" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-16 px-6 py-24 lg:grid-cols-2">
            <div>
              <p className="label">Certifications</p>
              <h2 id="certs-title" className="display mt-3 text-4xl font-bold">
                Verified on Credly.
              </h2>
              <ul className="mt-10 border-t border-line">
                {certifications.map((c) => (
                  <li key={c.url} className="border-b border-line">
                    <ExternalLink
                      href={c.url}
                      className="group grid grid-cols-[1fr_auto] items-center gap-4 py-4 hover:text-pass"
                    >
                      <span>
                        <span className="block font-semibold">{c.name}</span>
                        <span className="block text-sm text-muted">{c.issuer}</span>
                      </span>
                      <span className="font-mono text-xs text-muted group-hover:text-pass">
                        Verify<span aria-hidden="true"> ↗</span>
                      </span>
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="label">Education</p>
              <h2 className="display mt-3 text-4xl font-bold">Graduating June 2027.</h2>
              <ol className="mt-10 border-t border-line">
                {education.map((s) => (
                  <li key={s.name} className="grid gap-1 border-b border-line py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="font-semibold">{s.name}</span>
                      <span className="font-mono text-xs text-muted">{s.years}</span>
                    </div>
                    <span className="text-sm text-muted">{s.level}</span>
                    {s.note && <span className="mt-1 text-sm leading-relaxed">{s.note}</span>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" aria-labelledby="contact-title" className="border-t border-line bg-card">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="label">Contact</p>
              <h2 id="contact-title" className="display mt-3 text-4xl font-bold sm:text-5xl">
                Hiring an intern?
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{profile.lookingFor}</p>
              <div className="mt-8">
                <p className="label">Email</p>
                <div className="mt-2">
                  <CopyEmail email={profile.email} />
                </div>
              </div>
              <ul className="mt-6 grid gap-3">
                <li>
                  <ExternalLink
                    href={profile.links.linkedin}
                    className="font-semibold underline-offset-4 hover:text-pass hover:underline"
                  >
                    LinkedIn<span aria-hidden="true"> ↗</span>
                  </ExternalLink>
                </li>
                <li>
                  <ExternalLink
                    href={profile.links.github}
                    className="font-semibold underline-offset-4 hover:text-pass hover:underline"
                  >
                    GitHub · fishdips<span aria-hidden="true"> ↗</span>
                  </ExternalLink>
                </li>
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-8 font-mono text-xs text-muted">
          <span>© 2026 {profile.name}</span>
          <span>Built with Next.js · hosted on Vercel</span>
        </div>
      </footer>
    </>
  );
}
