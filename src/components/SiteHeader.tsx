import Link from "next/link";
import { profile } from "@/content/profile";
import { ModeSwitch } from "./bench/ModeSwitch";

const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#skills", label: "Skills" },
  { href: "/#certificates", label: "Certificates" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-bar">
        <Link href="/" className="site-name">
          {profile.shortName}
        </Link>
        <ModeSwitch />
      </div>
      <nav aria-label="Sections" className="site-nav">
        <ul>
          {nav.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
