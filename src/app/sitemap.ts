import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }, ...projects.map((project) => ({ url: `${siteUrl}/work/${project.slug}` }))];
}
