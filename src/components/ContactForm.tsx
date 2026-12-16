"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage } from "@/app/actions";
import type { ContactField, ContactState } from "@/lib/contact-schema";
import { shake } from "@/lib/motion";

const fields: { name: ContactField; label: string; type: string; autoComplete: string; max: number }[] = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name", max: 80 },
  { name: "email", label: "Your email", type: "email", autoComplete: "email", max: 254 },
];

const input =
  "w-full rounded-lg border border-line bg-card px-4 py-3 text-base outline-none transition-colors duration-[var(--m-fast)] focus:border-ink aria-[invalid=true]:border-fail";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);

  // When the form first appears in the browser: the bot check compares against this.
  // Kept in a ref, not a hidden input, because React resets the form after each submit.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const submit = (formData: FormData) => {
    formData.set("startedAt", String(startedAt.current));
    return action(formData);
  };

  // Wrong input: nudge the first bad field and move focus to it.
  useEffect(() => {
    if (state.status !== "invalid") return;
    const first = Object.keys(state.errors)[0];
    const el = formRef.current?.elements.namedItem(first ?? "");
    if (el instanceof HTMLElement) {
      shake(el);
      el.focus();
    }
  }, [state]);

  if (state.status === "sent") {
    return (
      <div role="status" className="flex items-start gap-4 rounded-xl border border-line bg-card p-6">
        <svg className="m-check shrink-0 text-pass" viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            pathLength="1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div>
          <p className="font-semibold">Message sent.</p>
          <p className="mt-1 text-muted">Thanks for reaching out. I&apos;ll reply to the email you gave.</p>
        </div>
      </div>
    );
  }

  const errors = state.status === "invalid" ? state.errors : {};
  const values = state.status === "invalid" || state.status === "error" ? state.values : {};
  const buttonState = pending ? "busy" : "idle";

  return (
    <form ref={formRef} action={submit} noValidate className="grid gap-5">
      {fields.map((f) => (
        <div key={f.name} className="grid gap-2">
          <label htmlFor={`contact-${f.name}`} className="text-sm font-semibold">
            {f.label}
          </label>
          <input
            id={`contact-${f.name}`}
            name={f.name}
            type={f.type}
            autoComplete={f.autoComplete}
            maxLength={f.max}
            required
            defaultValue={values[f.name]}
            aria-invalid={errors[f.name] ? true : undefined}
            aria-describedby={errors[f.name] ? `contact-${f.name}-error` : undefined}
            className={input}
          />
          {errors[f.name] && (
            <p id={`contact-${f.name}-error`} className="text-sm text-fail">
              {errors[f.name]}
            </p>
          )}
        </div>
      ))}

      <div className="grid gap-2">
        <label htmlFor="contact-message" className="text-sm font-semibold">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          minLength={20}
          maxLength={2000}
          required
          defaultValue={values.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
          className={`${input} resize-y`}
        />
        {errors.message ? (
          <p id="contact-message-error" className="text-sm text-fail">
            {errors.message}
          </p>
        ) : (
          <p id="contact-message-hint" className="text-sm text-muted">
            20 to 2,000 characters. Tell me about the role or project.
          </p>
        )}
      </div>

      {/* Spam traps: people never see or fill "website"; bots usually do. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "error" && (
        <p role="alert" className="rounded-lg border border-fail/40 bg-fail/5 px-4 py-3 text-sm text-fail">
          {state.message}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          data-state={buttonState}
          className="m-submit m-press rounded-full bg-ink px-7 py-3.5 font-semibold text-paper hover:bg-pass disabled:cursor-progress"
        >
          <span data-for="idle">Send message</span>
          <span data-for="busy">Sending…</span>
          <span data-for="done">Sent</span>
        </button>
      </div>
    </form>
  );
}
