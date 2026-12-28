import Link from "next/link";
import { profile } from "@/content/profile";

/** Who, what and the two things to do. AERCS already shows underneath, drawing itself. */
export function Opening() {
  const [build, test] = profile.headline;
  return (
    <section aria-labelledby="headline" className="wrap pair opening">
      <h1 id="headline" className="opening-title">
        <span className="block">{build}</span> <span className="block">{test}</span>
      </h1>
      <div className="self-end">
        <p className="lead">{profile.intro}</p>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={profile.resume} download className="btn btn-solid">
            Download resume
          </a>
          <Link href="/#contact" className="link">
            Contact me
          </Link>
        </p>
      </div>
    </section>
  );
}
