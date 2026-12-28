import type { Metadata, Viewport } from "next";
import { Anybody, Doto, Mona_Sans, Space_Mono } from "next/font/google";
import { connection } from "next/server";
import { TestBench } from "@/components/bench/Bench";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { profile, siteUrl } from "@/content/profile";
import "./globals.css";

// Fonts are downloaded at build time and served from this site (CSP: font-src 'self').
// Anybody comes with its width axis, because visitors can stretch the headline.
const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"] });
const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin"] });
// The two faces discbar itself uses, for its copy on the page. Not worth holding anything up for.
const spaceMono = Space_Mono({ variable: "--font-space-mono", subsets: ["latin"], weight: "400", preload: false });
const doto = Doto({ variable: "--font-doto", subsets: ["latin"], weight: "900", preload: false });

const title = `${profile.shortName}: software developer and tester`;
const description =
  "Final-year IT student in Cebu, looking for an internship in software development, software testing or data analytics.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${profile.shortName}` },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", url: "/", siteName: profile.shortName },
  twitter: { card: "summary_large_image" },
  // Don't let browsers turn numbers into phone links.
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Render per request: the strict CSP gives every response a fresh nonce.
  await connection();

  return (
    // The attribute tells Next to jump, not glide, to the top of a new page.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${anybody.variable} ${mona.variable} ${spaceMono.variable} ${doto.variable}`}
    >
      <body className="min-h-dvh bg-paper text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ink focus:px-4 focus:py-3 focus:font-bold focus:text-paper"
        >
          Skip to content
        </a>
        <TestBench>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </TestBench>
      </body>
    </html>
  );
}
