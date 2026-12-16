import { describe, expect, it } from "vitest";
import { contactSchema, looksLikeBot } from "../src/lib/contact-schema";
import { createRateLimiter } from "../src/lib/rate-limit";
import { buildCsp } from "../src/proxy";

const valid = { name: "Ana Reyes", email: "ana@example.com", message: "Hello! We have an internship opening for QA." };

describe("contactSchema", () => {
  it("accepts a normal message and trims it", () => {
    const r = contactSchema.safeParse({ ...valid, name: "  Ana Reyes  " });
    expect(r.success && r.data.name).toBe("Ana Reyes");
  });

  it("rejects a bad email, a short message and an overlong one", () => {
    expect(contactSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false);
  });

  it("rejects line breaks in the name (header injection)", () => {
    expect(contactSchema.safeParse({ ...valid, name: "Ana\r\nBcc: spam@example.com" }).success).toBe(false);
  });

  it("strips control characters", () => {
    const r = contactSchema.safeParse({ ...valid, message: "Hello\u0000 there, this is long enough." });
    expect(r.success && r.data.message).toBe("Hello there, this is long enough.");
  });
});

describe("looksLikeBot", () => {
  const now = 1_000_000_000;
  it("passes a person who took a while", () => expect(looksLikeBot("", now - 30_000, now)).toBe(false));
  it("flags a filled honeypot", () => expect(looksLikeBot("http://spam", now - 30_000, now)).toBe(true));
  it("flags instant submits", () => expect(looksLikeBot("", now - 500, now)).toBe(true));
  it("flags a missing or junk timestamp", () => expect(looksLikeBot("", "abc", now)).toBe(true));
});

describe("createRateLimiter", () => {
  it("allows up to the limit, then blocks until the window passes", () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(check("a", 0).ok).toBe(true);
    expect(check("a", 10).ok).toBe(true);
    expect(check("a", 20).ok).toBe(false);
    expect(check("b", 20).ok).toBe(true); // other senders are unaffected
    expect(check("a", 1001).ok).toBe(true);
  });
});

describe("buildCsp", () => {
  it("only allows nonced scripts in production", () => {
    const csp = buildCsp("abc123", false);
    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });
});
