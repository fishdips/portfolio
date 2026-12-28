import { profile } from "@/content/profile";
import { ContactForm } from "./ContactForm";
import { CopyEmail } from "./CopyEmail";
import { ExternalLink } from "./ExternalLink";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="on-mist section">
      <div className="wrap grid gap-x-[clamp(3rem,8vw,8rem)] gap-y-12 lg:grid-cols-2">
        <div>
          <h2 id="contact-title" className="title">
            Looking for an intern?
          </h2>
          <p className="lead mt-5 max-w-md">{profile.lookingFor}</p>
          <div className="mt-8 grid justify-items-start gap-5">
            <CopyEmail email={profile.email} />
            <a href={profile.resume} download className="btn btn-solid">
              Download resume
            </a>
            <p className="flex gap-6">
              <ExternalLink href={profile.links.linkedin} className="link">
                LinkedIn
              </ExternalLink>
              <ExternalLink href={profile.links.github} className="link">
                GitHub
              </ExternalLink>
            </p>
          </div>
        </div>
        <div className="shot bg-paper p-[clamp(1.25rem,3vw,2.25rem)]">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
