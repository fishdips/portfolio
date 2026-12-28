// The checks this site runs on itself, in the visitor's browser. Each one measures
// the real page, so breaking the page really fails them. Browser-only.
//
// Elements to measure are marked with data-t="..." in the components.

import { contrast, contrastNeeded, headingsInOrder, parseColor, type Rgb } from "./measure";

export type Area = "opening" | "work" | "skills" | "certificates" | "contact" | "page";
export type Result = {
  pass: boolean;
  actual: string;
  /** What the visitor did to the element, for the bug report. */
  did?: string;
};
export type Check = {
  id: string;
  area: Area;
  name: string;
  expected: string;
  /** The title of the bug report when it fails. Without one, the name is used. */
  bug?: string;
  /** Null when the page has nothing for this check to measure. */
  run: () => Result | null | Promise<Result | null>;
  /** Fetches something, so it runs once per visit and not while dragging. */
  slow?: boolean;
  /** Can't be repaired from the page (a slow connection), so it's listed without opening a bug report. */
  quiet?: boolean;
};

const one = (name: string) => document.querySelector<HTMLElement>(`[data-t="${name}"]`);
const all = <T extends Element = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const visible = (el: Element) => el.checkVisibility({ visibilityProperty: true }) && !el.closest("[aria-hidden=true]");
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;

/** The first solid color behind an element. */
function backdrop(el: Element): Rgb {
  for (let at: Element | null = el; at; at = at.parentElement) {
    const color = parseColor(getComputedStyle(at).backgroundColor);
    if (color && color.alpha > 0.99) return color.rgb;
  }
  return [255, 255, 255];
}

function textContrast(el: Element): number {
  const color = parseColor(getComputedStyle(el).color);
  return color ? contrast(color.rgb, backdrop(el)) : 21;
}

function bigEnough(el: HTMLElement | null, min: number): Result | null {
  if (!el) return null;
  const { width, height } = el.getBoundingClientRect();
  return {
    pass: width >= min && height >= min,
    actual: `${Math.round(width)} × ${Math.round(height)} px`,
    did: el.dataset.did,
  };
}

/** Asks the server whether a page or file is there, once per visit. */
const answers = new Map<string, Promise<Response | null>>();
function ask(url: string): Promise<Response | null> {
  let answer = answers.get(url);
  if (!answer) {
    answer = fetch(url, { method: "HEAD" }).catch(() => null);
    answers.set(url, answer);
    // Only good answers are kept, so testing again really asks again.
    void answer.then((res) => res?.ok || answers.delete(url));
  }
  return answer;
}

let scriptErrors = 0;
if (typeof window !== "undefined") {
  addEventListener("error", (e) => {
    if (e instanceof ErrorEvent) scriptErrors++;
  });
  addEventListener("unhandledrejection", () => scriptErrors++);
}

export const checks: Check[] = [
  {
    id: "headline-fits",
    area: "opening",
    name: "Headline stays inside its box",
    expected: "No letter goes past the edge of the blue box.",
    bug: "Headline runs out of its box",
    run() {
      const word = one("break-it");
      const box = one("opening-box");
      if (!word || !box) return null;
      const spare = Math.round(box.getBoundingClientRect().right - word.getBoundingClientRect().right);
      return {
        pass: spare >= 0,
        actual: spare >= 0 ? `${spare} px to spare` : `${-spare} px past the edge`,
        did: word.dataset.did,
      };
    },
  },
  {
    id: "intro-contrast",
    area: "opening",
    name: "Intro is easy to read",
    expected: "Contrast between text and background is at least 4.5 to 1.",
    bug: "Intro is too faint to read",
    run() {
      const intro = one("intro");
      if (!intro) return null;
      const ratio = textContrast(intro);
      return { pass: ratio >= 4.5, actual: `${ratio.toFixed(1)} to 1`, did: intro.dataset.did };
    },
  },
  {
    id: "button-size",
    area: "opening",
    name: "Work button is easy to tap",
    expected: "At least 44 × 44 px, about the size of a fingertip.",
    bug: "Work button is too small to tap",
    run: () => bigEnough(one("work-button"), 44),
  },
  {
    id: "resume-opens",
    area: "opening",
    name: "Resume is there to download",
    expected: "The server answers with a PDF.",
    slow: true,
    async run() {
      const link = document.querySelector<HTMLAnchorElement>('main a[href$=".pdf"]');
      if (!link) return null;
      const res = await ask(link.href);
      const type = res?.headers.get("content-type") ?? "";
      if (!res) return { pass: false, actual: "No answer from the server" };
      return { pass: res.ok && type.includes("pdf"), actual: res.ok ? "PDF found" : `Error ${res.status}` };
    },
  },
  {
    id: "project-pages",
    area: "work",
    name: "Every project page opens",
    expected: "The server finds each page.",
    slow: true,
    async run() {
      const urls = [...new Set(all<HTMLAnchorElement>('main a[href^="/work/"]').map((a) => a.href))];
      if (!urls.length) return null;
      const found = (await Promise.all(urls.map(ask))).filter((res) => res?.ok).length;
      return { pass: found === urls.length, actual: `${found} of ${urls.length} found` };
    },
  },
  {
    id: "pictures-described",
    area: "work",
    name: "Pictures are described for blind visitors",
    expected: "Every picture has a written description.",
    run() {
      const pictures = all<HTMLImageElement>("main img");
      if (!pictures.length) return null;
      const described = pictures.filter((img) => img.alt.trim().length > 10).length;
      return { pass: described === pictures.length, actual: `${described} of ${pictures.length} described` };
    },
  },
  {
    id: "tests-add-up",
    area: "work",
    name: "AERCS numbers add up",
    expected: "Passed and failed in round one equal all the test cases.",
    run() {
      const el = one("aercs-numbers");
      if (!el) return null;
      const [passed, failed, total] = ["passed", "failed", "total"].map((k) => Number(el.dataset[k]));
      return { pass: passed + failed === total, actual: `${passed} + ${failed} = ${passed + failed}` };
    },
  },
  {
    id: "skills-used",
    area: "skills",
    name: "Ticked skills name a real project",
    expected: "Every tick points to a project on this page.",
    run() {
      const ticks = all("[data-skill-project]");
      if (!ticks.length) return null;
      const real = ticks.filter((t) => document.getElementById(t.dataset.skillProject ?? "")).length;
      return { pass: real === ticks.length, actual: `${real} of ${ticks.length} ticks` };
    },
  },
  {
    id: "certificates-linked",
    area: "certificates",
    name: "Certificates can be verified",
    expected: "Each one links to its badge on Credly.",
    run() {
      const rows = all("[data-certificate]");
      if (!rows.length) return null;
      const linked = rows.filter((r) => r.querySelector('a[href^="https://www.credly.com/badges/"]')).length;
      return { pass: linked === rows.length, actual: `${linked} of ${rows.length} linked` };
    },
  },
  {
    id: "fields-labeled",
    area: "contact",
    name: "Every field says what it is for",
    expected: "Each field has a label.",
    run() {
      const fields = all<HTMLInputElement>("main form :is(input, textarea)").filter(visible);
      if (!fields.length) return null;
      const labeled = fields.filter((f) => f.labels?.length).length;
      return { pass: labeled === fields.length, actual: `${labeled} of ${fields.length} labeled` };
    },
  },
  {
    id: "fields-visible",
    area: "contact",
    name: "Fields are easy to see",
    expected: "Field borders have a contrast of at least 3 to 1.",
    run() {
      const fields = all("main form :is(input, textarea)").filter(visible);
      if (!fields.length) return null;
      const ratios = fields.map((f) => {
        const border = parseColor(getComputedStyle(f).borderTopColor);
        return border ? contrast(border.rgb, backdrop(f.parentElement ?? f)) : 1;
      });
      const lowest = Math.min(...ratios);
      return { pass: lowest >= 3, actual: `${lowest.toFixed(1)} to 1` };
    },
  },
  {
    id: "menu-links",
    area: "page",
    name: "Menu links lead somewhere",
    expected: "Every menu link has a matching section.",
    run() {
      const links = all<HTMLAnchorElement>("header nav a").map((a) => new URL(a.href));
      const here = links.filter((url) => url.pathname === location.pathname && url.hash);
      if (!here.length) return null;
      const found = here.filter((url) => document.getElementById(url.hash.slice(1))).length;
      return { pass: found === here.length, actual: `${found} of ${here.length} found` };
    },
  },
  {
    id: "text-contrast",
    area: "page",
    name: "All text is easy to read",
    expected: "Contrast of 4.5 to 1, or 3 to 1 for large text.",
    run() {
      // Everything except the intro, which has a check of its own.
      const texts = all("main *, header *, footer *").filter(
        (el) =>
          visible(el) &&
          !el.closest('[data-t="intro"], [data-bench]') &&
          [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()),
      );
      const unclear = texts.filter((el) => {
        const { fontSize, fontWeight } = getComputedStyle(el);
        return textContrast(el) < contrastNeeded(parseFloat(fontSize), Number(fontWeight));
      }).length;
      return {
        pass: unclear === 0,
        actual: unclear ? `${unclear} hard to read` : `${count(texts.length, "piece")} of text checked`,
      };
    },
  },
  {
    id: "tap-targets",
    area: "page",
    name: "Links and buttons are not too small",
    expected: "At least 24 × 24 px, unless inside a sentence.",
    run() {
      const targets = all("main :is(a, button, input, textarea), header :is(a, button)").filter(
        (el) => visible(el) && getComputedStyle(el).display !== "inline" && !el.closest('[data-t="work-button"]'),
      );
      const small = targets.filter((el) => {
        const { width, height } = el.getBoundingClientRect();
        return width < 24 || height < 24;
      }).length;
      return { pass: small === 0, actual: small ? `${small} too small` : `${targets.length} measured` };
    },
  },
  {
    id: "headings",
    area: "page",
    name: "Headings are in order",
    expected: "One main heading, and no level is skipped.",
    run() {
      const levels = all("main :is(h1, h2, h3, h4)")
        .filter(visible)
        .map((h) => Number(h.tagName[1]));
      return { pass: headingsInOrder(levels), actual: count(levels.length, "heading") };
    },
  },
  {
    id: "safe-links",
    area: "page",
    name: "Links to other sites are safe",
    expected: "New tabs get no control over this one.",
    run() {
      const links = all<HTMLAnchorElement>('a[target="_blank"]');
      if (!links.length) return null;
      const safe = links.filter((a) => a.relList.contains("noopener")).length;
      return { pass: safe === links.length, actual: `${safe} of ${links.length} safe` };
    },
  },
  {
    id: "first-paint",
    quiet: true,
    area: "page",
    name: "Page shows up quickly",
    expected: "Something to read within 3 seconds.",
    run() {
      const paint = performance.getEntriesByName("first-contentful-paint")[0];
      if (!paint) return null;
      return { pass: paint.startTime <= 3000, actual: `${(paint.startTime / 1000).toFixed(2)} seconds for you` };
    },
  },
  {
    id: "no-errors",
    area: "page",
    name: "Nothing crashed",
    expected: "No script errors since you opened the page.",
    run: () => ({ pass: scriptErrors === 0, actual: count(scriptErrors, "error") }),
  },
];

/** Runs the checks that apply to this page. Pass a filter to run only some. */
export async function runChecks(which: (check: Check) => boolean = () => true): Promise<Map<string, Result>> {
  const found = new Map<string, Result>();
  await Promise.all(
    checks.filter(which).map(async (check) => {
      const result = await check.run();
      if (result) found.set(check.id, result);
    }),
  );
  return found;
}
