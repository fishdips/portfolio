import { profile } from "@/content/profile";
import { AreaResults } from "./bench/Results";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";
import { ExternalLink } from "./ExternalLink";
import { Verdict } from "./Verdict";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="field field-sky">
      <div className="wrap grid gap-x-20 gap-y-12 py-[clamp(4rem,9vw,8rem)] lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 id="contact-title" className="display h-section" data-box="heading">
            Need an intern who tests things?
          </h2>
          <Verdict />
          <p className="mt-8 max-w-md text-lg">{profile.lookingFor}</p>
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
          <div className="contact-form" data-box="form" data-stop="Write to me" data-stop-size="">
            <ContactForm />
          </div>
          <AreaResults area="contact" className="mt-8" />
        </div>
      </div>
      <div className="wrap">
        <AreaResults area="page" className="mb-16" />
      </div>
    </section>
  );
}
