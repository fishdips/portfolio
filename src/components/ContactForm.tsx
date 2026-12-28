"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage } from "@/app/actions";
import type { ContactField, ContactState } from "@/lib/contact-schema";
import { shake } from "@/lib/motion";
import { Mark } from "./bench/Mark";

const fields: { name: ContactField; label: string; type: string; autoComplete: string; max: number }[] = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name", max: 80 },
  { name: "email", label: "Your email", type: "email", autoComplete: "email", max: 254 },
];

/** The shortest message the server accepts (see contact-schema.ts). */
const MIN_MESSAGE = 20;

const input =
  "w-full border-2 border-ink bg-paper px-4 py-3 text-base outline-offset-2 transition-colors duration-[var(--m-fast)] focus:bg-content/30 aria-[invalid=true]:border-fail";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(0);
  const [typed, setTyped] = useState(0);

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
      <div role="status" className="flex items-start gap-3 border-2 border-ink bg-padding p-6">
        <Mark pass />
        <div>
          <p className="text-lg font-bold leading-tight">Message sent</p>
          <p className="mt-2">Thanks for writing. I&apos;ll reply to the email address you gave.</p>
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
          <label htmlFor={`contact-${f.name}`} className="font-bold">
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
            <p id={`contact-${f.name}-error`} className="text-[0.9375rem] font-semibold text-fail">
              {errors[f.name]}
            </p>
          )}
        </div>
      ))}

      <div className="grid gap-2">
        <label htmlFor="contact-message" className="font-bold">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          minLength={MIN_MESSAGE}
          maxLength={2000}
          required
          defaultValue={values.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
          className={`${input} resize-y`}
          onInput={(e) => setTyped(e.currentTarget.value.trim().length)}
        />
        {errors.message ? (
          <p id="contact-message-error" className="text-[0.9375rem] font-semibold text-fail">
            {errors.message}
          </p>
        ) : (
          <p id="contact-message-hint" className="text-[0.9375rem] text-soft">
            {typed > 0 && typed < MIN_MESSAGE
              ? `${MIN_MESSAGE - typed} more ${typed === MIN_MESSAGE - 1 ? "character" : "characters"} to go.`
              : "Tell me about the role or project, in 20 to 2,000 characters."}
          </p>
        )}
      </div>

      {/* Spam traps: people never see or fill "website"; bots usually do. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "error" && (
        <p role="alert" className="border-2 border-fail px-4 py-3 font-semibold text-fail">
          {state.message}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          data-state={buttonState}
          className="btn btn-solid m-submit disabled:cursor-progress"
        >
          <span data-for="idle">Send message</span>
          <span data-for="busy">Sending…</span>
        </button>
      </div>
    </form>
  );
}
