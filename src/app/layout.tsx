import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

// Fonts are downloaded at build time and served from this site (CSP: font-src 'self').
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

const description = `${profile.name}: final-year IT student building Java, Spring Boot, React and ServiceNow apps, with QA and AWS experience.`;

const siteUrl = "https://jay-z-olimba.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.shortName} · Developer & QA`,
  description,
  alternates: { canonical: "/" },
  openGraph: { title: `${profile.shortName} · Developer & QA`, description, type: "website", url: "/" },
  // Don't let browsers turn numbers into phone links.
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: "#f4f2ec" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh bg-paper text-ink">{children}</body>
    </html>
  );
}
