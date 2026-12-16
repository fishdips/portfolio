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

The page has one signature animation. Everything else stays small and quick.

- **Signature:** the projects row slides sideways as you scroll down (`src/components/ProjectsScene.tsx`).
- **Supporting:** the test-results card in the hero leans toward the mouse in 3D, the headline
  rises word by word, project cards grow into their detail view
  (View Transitions), the skills tabs' underline glides, and the contact button rolls from
  "Send" to "Sending…". Copying the email shows a short toast, and discbar's disc spins only
  while you hover its card.
- Everything respects **reduced motion**. With that setting, the projects become an ordinary
  row you swipe, and nothing moves on its own.

## Contact form setup

1. Create a free [Resend](https://resend.com) account and an API key.
2. In Vercel → Project → Settings → Environment Variables, add `RESEND_API_KEY` and
   `CONTACT_TO_EMAIL` (your Resend account email, while you use Resend's test sender).
3. Redeploy. Without these, the form tells visitors to reach out on LinkedIn instead.
