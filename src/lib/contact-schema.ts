import { z } from "zod";

// Control characters (except tab and newline) have no business in a message.
const CONTROL_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F]/g;

const clean = (s: string) => s.replace(CONTROL_CHARS, "").trim();

/** The contact form, validated on the server. The browser checks are only a convenience. */
export const contactSchema = z.object({
  name: z
    .string()
    .transform(clean)
    .pipe(z.string().min(2, "Please enter your name.").max(80, "Please keep your name under 80 characters."))
    // Names never contain line breaks: this also blocks email header tricks.
    .refine((s) => !/[\r\n]/.test(s), "Please enter your name on one line."),
  email: z
    .string()
    .transform(clean)
    .pipe(z.email("Please enter a valid email address.").max(254, "That email address is too long.")),
  message: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .min(20, "Please write at least 20 characters.")
        .max(2000, "Please keep your message under 2,000 characters."),
    ),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: Partial<Record<ContactField, string>>; values: Partial<ContactInput> }
  | { status: "error"; message: string; values: Partial<ContactInput> };

/** Bots fill hidden fields and submit instantly; people do neither. */
export function looksLikeBot(honeypot: unknown, startedAt: unknown, now = Date.now()): boolean {
  if (typeof honeypot === "string" && honeypot.length > 0) return true;
  const started = Number(startedAt);
  if (!Number.isFinite(started)) return true;
  const elapsed = now - started;
  // Under 3 seconds is too fast to type a message; over a day is a replayed form.
  return elapsed < 3_000 || elapsed > 86_400_000;
}
