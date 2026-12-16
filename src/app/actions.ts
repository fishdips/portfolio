"use server";

import { headers } from "next/headers";
import { contactSchema, looksLikeBot, type ContactField, type ContactState } from "@/lib/contact-schema";
import { createRateLimiter } from "@/lib/rate-limit";

// 3 messages per sender every 10 minutes, and 40 in total per day.
const perSender = createRateLimiter({ limit: 3, windowMs: 10 * 60_000 });
const perDay = createRateLimiter({ limit: 40, windowMs: 24 * 60 * 60_000 });

const CONTACT_FALLBACK = "Please reach me on LinkedIn instead.";

/** Server Action behind the contact form. Next.js rejects calls from other origins. */
export async function sendMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  // Echo back only capped values, so a failed submit keeps what the person typed.
  const values = { name: raw.name.slice(0, 80), email: raw.email.slice(0, 254), message: raw.message.slice(0, 2000) };

  // Bots get a fake "sent" so they learn nothing.
  if (looksLikeBot(formData.get("website"), formData.get("startedAt"))) return { status: "sent" };

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Partial<Record<ContactField, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as ContactField;
      errors[field] ??= issue.message;
    }
    return { status: "invalid", errors, values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!perSender(ip).ok) {
    return {
      status: "error",
      message: "You've sent a few messages already. Please try again in a few minutes.",
      values,
    };
  }
  if (!perDay("all").ok) {
    return { status: "error", message: `The inbox is full for today. ${CONTACT_FALLBACK}`, values };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    return { status: "error", message: `The contact form isn't connected yet. ${CONTACT_FALLBACK}`, values };
  }

  const { name, email, message } = parsed.data;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        // Plain text only: nothing the visitor typed is ever rendered as HTML.
        text: `${message}\n\n— ${name} <${email}>`,
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
  } catch (error) {
    // Log the failure for Vercel's logs, without the visitor's message.
    console.error("contact: send failed", error instanceof Error ? error.message : error);
    return { status: "error", message: `Your message couldn't be sent. ${CONTACT_FALLBACK}`, values };
  }

  return { status: "sent" };
}
