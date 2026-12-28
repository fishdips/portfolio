import { NextResponse, type NextRequest } from "next/server";

/**
 * Builds the Content-Security-Policy for one request.
 *
 * Scripts only run if they come from this site AND carry this request's
 * nonce (a random one-time value). An attacker who manages to inject a
 * <script> tag can't guess the nonce, so the browser refuses to run it.
 */
export function buildCsp(nonce: string, isDev: boolean): string {
  return [
    "default-src 'self'",
    // 'strict-dynamic' lets our own (nonced) scripts load the chunks they need.
    // React needs 'unsafe-eval' in development only, for error overlays.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // <style> tags need the nonce. style="" attributes are allowed because the
    // page passes CSS values (like the headline's width) that way; they can't run code.
    // (Development tools add their own <style> tags, and a nonce would switch 'unsafe-inline' off.)
    isDev ? "style-src-elem 'self' 'unsafe-inline'" : `style-src-elem 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    // The page only talks back to itself (the contact form's server action).
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

  // Next.js reads the nonce from the request's CSP header and adds it to
  // its own scripts while rendering.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    // Pages only: skip static files, the resume PDF and link prefetches, which don't need a CSP.
    // (Chrome's PDF viewer can't open a PDF served with object-src 'none'.)
    {
      source: "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|.*\\.pdf$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
