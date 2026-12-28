import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap py-[clamp(4rem,12vw,10rem)]">
      <h1 className="display h-section max-w-4xl">You found a page that doesn&apos;t exist</h1>
      <dl className="mt-8 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-lg">
        <dt className="font-bold">Expected</dt>
        <dd>A page at this address.</dd>
        <dt className="font-bold">Actual</dt>
        <dd>Nothing here. The link may be old or mistyped.</dd>
      </dl>
      <Link href="/" className="btn btn-solid mt-9">
        Go to the home page
      </Link>
    </section>
  );
}
