import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap section min-h-[60svh]">
      <h1 className="title">This page doesn&apos;t exist</h1>
      <p className="lead mt-5 text-soft">The link may be old or mistyped.</p>
      <Link href="/" className="btn btn-solid mt-8">
        Go to the home page
      </Link>
    </section>
  );
}
