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

## How the page works

It is made to be skimmed: who, what, resume and contact on the first screen, then one project at a time.
There is nothing to learn or to play with. Each project shows its own point while you scroll past it.

- **AERCS** (`src/components/AercsStory.tsx`) is told the way it was made. Its screen stays in place and
  goes from wireframe to finished app to tested: 153 of 162 test cases pass, then all 162. The wireframe
  is drawn from the measured positions of everything on the real screen (`src/content/aercs-screen.ts`),
  and `timeline()` in `src/lib/scenes/aercs.ts` decides what belongs to which scroll position. The totals
  are real; which squares fail is only for show.
- **VaultTech** counts down 30 days and hands its files over. **Kapé Kanto**'s window opens from a phone
  to a laptop. **discbar** plays while it is in view, with its own pause button, and makes no sound.
  **Gym Management** gets its payments signed.
- Scenes that follow the scroll share one small helper, `src/lib/scroll.ts`. No animation library is used.
- White, one navy, one blue. Red only marks a failed test (`src/app/globals.css`).

The pictures in `public/work` are screenshots of the real apps; AERCS, VaultTech and discbar show sample
data. With **reduced motion** or without JavaScript, everything shows its finished state, and the AERCS
texts become a plain list. The same happens when very large text doesn't fit next to the screen.

## Contact form setup

1. Create a free [Resend](https://resend.com) account and an API key.
2. In Vercel → Project → Settings → Environment Variables, add `RESEND_API_KEY` and
   `CONTACT_TO_EMAIL` (your Resend account email, while you use Resend's test sender).
3. Redeploy. Without these, the form tells visitors to reach out on LinkedIn instead.
