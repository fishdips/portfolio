import { profile } from "@/content/profile";
import { AreaResults } from "./bench/Results";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";
import { ExternalLink } from "./ExternalLink";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="wrap">
      <div className="grid gap-x-20 gap-y-12 py-[clamp(4rem,9vw,8rem)] lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 id="contact-title" className="display h-section" data-box="heading">
            Need an intern who tests things?
          </h2>
          <p className="mt-6 max-w-md text-lg">{profile.lookingFor}</p>
          <div className="mt-8 grid justify-items-start gap-4">
            <CopyEmail email={profile.email} />
            <a href={profile.resume} download className="btn btn-solid">
              Download resume
            </a>
            <p className="mt-2 flex gap-6">
              <ExternalLink href={profile.links.linkedin} className="link">
                LinkedIn
              </ExternalLink>
              <ExternalLink href={profile.links.github} className="link">
                GitHub
              </ExternalLink>
            </p>
          </div>
        </div>
        <div>
          <div data-box="form">
            <ContactForm />
          </div>
          <AreaResults area="contact" className="mt-8" />
        </div>
      </div>
      <AreaResults area="page" className="mb-16" />
    </section>
  );
}
