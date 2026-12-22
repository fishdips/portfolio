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

All the text lives in [`src/content/profile.ts`](src/content/profile.ts). Edit it there, not in the components.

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

## Motion

One idea runs through the page: **162 dots, one for each test case in the AERCS capstone.**

- **Hero** (`src/components/TestRun.tsx`): the dots run once as a test. 153 pass, 9 fail, and the
  9 pass on retest. After that you can break them (press and drag, tap, or use the button) and
  retest. The totals are real; which squares fail is only for show.
- **Projects** (`src/components/ProjectsScene.tsx`): the same 162 dots rearrange into a picture of
  each project as you scroll. Evidence gets filed into a folder, requests travel between two
  clients and one server, scrolling spins discbar's record, and the barbell turns green once it is
  signed off.
- **Small details**: dots light up on the way to the chosen skills tab, count the first 20
  characters of a message, and land one by one as a tick when it is sent.

How it works: `src/lib/dots/shapes.ts` holds the pictures as pure functions (covered by
`tests/dots.test.ts`), and `src/lib/dots/field.ts` moves and draws them on a canvas with springs and
gravity. No animation library. The canvas stops drawing when nothing moves.

With **reduced motion** or no JavaScript, every project shows its finished picture as plain SVG and
nothing moves on its own.

## Contact form setup

1. Create a free [Resend](https://resend.com) account and an API key.
2. In Vercel → Project → Settings → Environment Variables, add `RESEND_API_KEY` and
   `CONTACT_TO_EMAIL` (your Resend account email, while you use Resend's test sender).
3. Redeploy. Without these, the form tells visitors to reach out on LinkedIn instead.
