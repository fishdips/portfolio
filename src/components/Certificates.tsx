import { certifications, education } from "@/content/profile";
import { ExternalLink } from "./ExternalLink";

export function Certificates() {
  return (
    <section
      id="certificates"
      aria-labelledby="certificates-title"
      className="section scroll-mt-[clamp(6rem,8vw,8rem)] pt-0!"
    >
      <div className="wrap grid gap-x-[clamp(3rem,8vw,8rem)] gap-y-16 lg:grid-cols-2">
        <div>
          <h2 id="certificates-title" className="title">
            Certificates
          </h2>
          <ul className="mt-[clamp(1.5rem,3vw,2.5rem)] border-b border-line">
            {certifications.map((c) => (
              <li key={c.url}>
                <ExternalLink href={c.url} className="certificate">
                  <span>
                    <span className="block font-semibold">{c.name}</span>
                    <span className="text-soft">{c.issuer}</span>
                  </span>
                  <span className="certificate-verify">Verify</span>
                </ExternalLink>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="title">Education</h2>
          <ul className="mt-[clamp(1.5rem,3vw,2.5rem)] border-b border-line">
            {education.map((school) => (
              <li key={school.name} className="border-t border-line py-4">
                <span className="block font-semibold">{school.name}</span>
                <span className="block text-soft">
                  {school.level}, {school.years}
                </span>
                {school.note && <span className="mt-2 block">{school.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
