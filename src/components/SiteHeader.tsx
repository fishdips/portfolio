import Link from "next/link";
import { profile } from "@/content/profile";
import { ModeSwitch } from "./bench/ModeSwitch";
import { SiteNav } from "./SiteNav";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-bar">
        <Link href="/" className="site-name">
          {profile.shortName}
        </Link>
        <ModeSwitch />
      </div>
      <SiteNav />
    </header>
  );
}
