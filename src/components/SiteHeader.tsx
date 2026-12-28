import Link from "next/link";
import { profile } from "@/content/profile";
import { SiteNav } from "./SiteNav";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-bar">
        <Link href="/" className="site-name">
          {profile.shortName}
        </Link>
        <SiteNav />
        <a href={profile.resume} download className="btn btn-line btn-small">
          Resume
        </a>
      </div>
      <SiteNav className="site-nav-row" />
    </header>
  );
}
