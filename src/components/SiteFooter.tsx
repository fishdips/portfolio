import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="field field-navy border-t-2 border-mid">
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-2 py-7 text-[0.9375rem]">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with Next.js, hosted on Vercel</span>
      </div>
    </footer>
  );
}
