# Jay-Z Olimba · Portfolio

My personal portfolio: projects, skills, certifications and a contact form.
Live at **https://jay-z-olimba.vercel.app**.

Built with Next.js 16 (App Router), TypeScript and Tailwind CSS 4, hosted on Vercel.

## Run it locally

```bash
npm install
cp .env.example .env.local   # optional: only needed for the contact form to send email
npm run dev                  # http://localhost:3000
npm run check                # lint, typecheck, formatting and tests
```

Most of the text lives in [`src/content/profile.ts`](src/content/profile.ts), including every project page.

## Security

| What                                                                                                                  | Where                       | Why                                                                   |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------- |
| Strict Content Security Policy with a fresh nonce per request                                                         | `src/proxy.ts`              | Only this site's own scripts can run, so injected scripts are blocked |
| Clickjacking, MIME sniffing, HSTS, referrer and permissions headers                                                   | `next.config.ts`            | Browser-level hardening on every response                             |
| Contact form validated on the server with Zod (lengths, email format, control characters, no line breaks in the name) | `src/lib/contact-schema.ts` | Never trust the browser                                               |
| Honeypot field and a minimum fill time                                                                                | `src/lib/contact-schema.ts` | Quietly drops most spam bots                                          |
| Rate limit: 3 messages per sender per 10 minutes, 40 a day in total                                                   | `src/app/actions.ts`        | Stops someone flooding the inbox                                      |
| Request size capped at 16 KB                                                                                          | `next.config.ts`            | Rejects oversized payloads early                                      |
| Plain-text email only, sent with `reply_to`                                                                           | `src/app/actions.ts`        | Visitor input is never rendered as HTML                               |
| No phone number anywhere (the resume PDF is a phone-free copy); the form's inbox address is an environment variable   | `public/`, `.env.example`   | Less personal data to scrape                                          |

Server Actions also reject requests from other origins, which protects the form against CSRF.
The rate limiter is kept in memory, so on Vercel each server instance counts separately. That's
enough for a portfolio; a shared store such as Upstash Redis would make it global.

## The idea: this page is under test

I build software and I test it, so the site does both to itself.

- **The first screen is a real box**, drawn the way a browser's inspector shows one: margin, border,
  padding, content. It starts as a wireframe and builds itself in about a second (CSS only, in
  `src/app/scenes.css`).
- **One blue in six tones, and red only when something is broken** (`src/app/globals.css`).
- **One selection box travels the whole page** (`src/components/Selector.tsx`, its arithmetic in
  `src/lib/scenes/selector.ts`). It starts around "break it.", frames each project, reads the skills
  line by line and ends on the contact form. Anything with a `data-stop` is one of its stops.
- **18 real checks run in the visitor's browser** (`src/lib/bench/checks.ts`). They measure text
  contrast, button sizes, links, form labels, headings and more on the live page.
- **Visitors can break it.** Pull "break it." out of the headline, fade the intro or shrink the work
  button. The matching check fails and a bug report opens along the bottom of the window, like a
  browser's inspector. "Repair and retest" puts everything back. The resume button and the contact form
  can't be broken, and the report stays clear of the resume button on normal phone and laptop screens.
- **Finished / Under test**, in the header, switches every page between the portfolio and its
  measurements.
- **AERCS** (`src/components/AercsStory.tsx`) is told the way it was made: a wireframe, the finished
  screen, 153 of 162 test cases passing, then all 162. The wireframe is drawn from the measured
  positions of everything on the real screen (`src/content/aercs-screen.ts`). The totals are real;
  which squares fail is only for show.
- **Every project has something to try**: pull a VaultTech vault to its date, play and move discbar,
  resize Kapé Kanto from a phone to a laptop, approve a payment in Gym Management.
- **The page ends with its own result** (`src/components/Verdict.tsx`): it runs all 18 checks and says
  what passed, or what the visitor left broken.

The pictures in `public/work` are screenshots of the real apps; AERCS, VaultTech and discbar show sample
data. On the page, discbar is redrawn at its real size and makes no sound. No animation library is used.

With **reduced motion** or without JavaScript, everything shows its finished state.

## Contact form setup

1. Create a free [Resend](https://resend.com) account and an API key.
2. In Vercel → Project → Settings → Environment Variables, add `RESEND_API_KEY` and
   `CONTACT_TO_EMAIL` (your Resend account email, while you use Resend's test sender).
3. Redeploy. Without these, the form tells visitors to reach out on LinkedIn instead.
