import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="on-mist text-[0.9375rem] text-soft">
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line py-7">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span>{profile.location}</span>
        </div>
      </div>
    </footer>
  );
}
