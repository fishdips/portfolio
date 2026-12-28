import { certifications, education } from "@/content/profile";
import { AreaResults } from "./bench/Results";
import { ExternalLink } from "./ExternalLink";

export function Certificates() {
  const [school, ...earlier] = education;
  return (
    <section id="certificates" aria-labelledby="certificates-title" className="field" data-box="certificates">
      <div className="wrap grid gap-x-20 gap-y-16 py-[clamp(4rem,8vw,7rem)] lg:grid-cols-[1.35fr_1fr]">
        <div>
          <h2 id="certificates-title" className="display h-section" data-box="heading">
            Five certificates you can check
          </h2>
          <AreaResults area="certificates" className="mt-8" />
          <div className="mt-14" data-stop="Certificates">
            <ul className="border-t-2 border-ink" data-box="list">
              {certifications.map((c) => (
                <li key={c.url} data-certificate className="border-b-2 border-ink">
                  <ExternalLink href={c.url} className="certificate">
                    <span>
                      <span className="block text-xl font-bold leading-snug">{c.name}</span>
                      {c.issuer}
                    </span>
                    <span className="font-bold underline decoration-2 underline-offset-4">Verify</span>
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="lg:pt-3">
          <h2 className="text-3xl font-extrabold leading-tight">Graduating in June 2027</h2>
          <p className="mt-5 text-lg font-bold">{school.level}</p>
          <p>
            {school.name}, since {school.years.slice(0, 4)}
          </p>
          <p className="mt-3">{school.note}.</p>
          <ul className="mt-8 grid gap-4 border-t-2 border-ink pt-5">
            {earlier.map((s) => (
              <li key={s.name}>
                <span className="block font-bold">{s.name}</span>
                {s.level}, {s.years}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
