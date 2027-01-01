/**
 * The site's section designs as content. Used by "Import from Word" and by
 * "Add section" in the editor. Class names come from the existing page CSS.
 */
import { business, sampleHref } from "@/content/business";
import type { PageNode, Props } from "./doc";

type Kids = PageNode | PageNode[];
export const h = (t: string, p: Props | string = {}, ...c: Kids[]): PageNode => ({
  t,
  p: typeof p === "string" ? { className: p } : p,
  c: c.flat(),
});

export type Card = { title: PageNode[]; body: PageNode[] };
export type Photo = { src: string; alt: string; width: number; height: number };

const icon = (name: string, size: number, strokeWidth: number) => h("Icon", { name, size, strokeWidth });
const pad = (i: number) => String(i + 1).padStart(2, "0");
const grid = () => h("div", { className: "sv2-grid-bg", "aria-hidden": "true" });
const reveal = (className: string, kids: PageNode[], stagger = false) =>
  h("Reveal", { variant: stagger ? "card" : "fade-up", ...(stagger ? { staggerChildren: true } : {}), className }, kids);

/** Orange ending, as in the hand-made headings: after "&", else the last two words. */
function accent(text: string): [string, string] {
  const amp = text.lastIndexOf(" & ");
  if (amp > 0 && amp < text.length - 4) return [text.slice(0, amp + 3), text.slice(amp + 3)];
  const words = text.split(" ");
  const n = words.length > 3 ? 2 : 1;
  return words.length < 2 ? ["", text] : [`${words.slice(0, -n).join(" ")} `, words.slice(-n).join(" ")];
}

export function heading(text: string, dark = false): PageNode {
  const [a, b] = accent(text);
  return dark
    ? h("TextReveal", { as: "h2", variant: "lines", className: "sv2-h2 is-dark" }, a, h("span", "sv2-accent", b))
    : h("ScrollFillText", { as: "h2", className: "sv2-h2" }, a, h("span", { className: "sv2-accent", "data-accent": true }, b));
}

export const lead = (c: PageNode[]) => h("p", "sd-lead-sub", c);

export type Tone = "cream" | "white" | "dark";
export function section(tone: Tone, kids: PageNode[], id?: string): PageNode {
  return h(
    "section",
    { className: `sv2-sec${tone === "cream" ? "" : ` is-${tone}`}`, ...(id ? { id } : {}) },
    ...(tone === "dark" ? [grid()] : []),
    h("div", "sv2-wrap", kids),
  );
}

export function button(label: string, href: string): PageNode {
  return h("MagneticButton", { fill: "dark" },
    h("a", { className: "sv2-btn", href },
      h("span", {}, label),
      h("span", { className: "sv2-btn-circle", "aria-hidden": "true" }, icon("ArrowUpRight", 17, 2.4))));
}

/** Where a button written in the Word file should go. */
export function buttonHref(label: string) {
  if (/sample/i.test(label)) return sampleHref;
  if (/talk|call/i.test(label)) return business.tel;
  if (/included/i.test(label)) return "#whats-included";
  if (/trades/i.test(label)) return "/trades/";
  if (/services/i.test(label)) return "/services/";
  return "#quote";
}

export function hero(o: {
  name: string; path: string; parent: { label: string; path: string };
  label: string; title: string; lead: PageNode[][]; buttons: string[]; photo: Photo;
}): PageNode {
  const [a, b] = accent(o.title);
  const [first = "Get My Free Quote", second] = o.buttons;
  return h("section", "sd-hero",
    grid(),
    h("div", { className: "sd-hero-glow", "aria-hidden": "true" }),
    h("div", "sv2-wrap",
      h("Breadcrumbs", { label: o.name, path: o.path, parent: o.parent }),
      h("div", "sd-hero-grid",
        h("div", {},
          h("div", "sv2-eyebrow", h("span", "sv2-pill-dark", o.label.toUpperCase())),
          h("TextReveal", { as: "h1", variant: "lines", scroll: false, delay: 0.1, className: "sv2-hero-title" },
            a, h("span", "sv2-accent", b)),
          ...o.lead.map((p) => h("p", "sv2-hero-lead", p)),
          h("div", "sv2-acts",
            button(first, buttonHref(first)),
            ...(second
              ? [h("a", { className: "sv2-more", href: buttonHref(second) }, h("span", {}, second), icon("ArrowRight", 15, 2.2))]
              : []))),
        h("div", "ab-hero-photo-frame",
          h("div", "ab-hero-photo-inner img-zoom",
            h("Image", { ...o.photo, priority: true, quality: 80, sizes: "(max-width: 1024px) 92vw, 460px", className: "ab-cover-img" }))))));
}

export const coverCards = (cards: Card[]) =>
  reveal("td-cover-grid", cards.map((c, i) =>
    h("article", "td-cover-card",
      h("div", "td-cover-top", h("span", "td-cover-num", pad(i))),
      h("h3", {}, c.title), h("p", {}, c.body))), true);

export const columns = (cards: Card[]) =>
  reveal("sv2-cols", cards.map((c, i) =>
    h("div", "sv2-col", h("span", "sv2-col-num", pad(i)), h("h3", {}, c.title), h("p", {}, c.body))), true);

export const darkCards = (cards: Card[]) =>
  reveal("td-details-grid", cards.map((c, i) =>
    h("article", "td-detail-card",
      h("div", "td-detail-top", h("span", "td-detail-tag", `DETAIL ${pad(i)}`)),
      h("h3", {}, c.title), h("p", {}, c.body))), true);

export const ruledList = (cards: Card[]) =>
  reveal("", [h("ul", "td-proj-list", cards.map((c, i) =>
    h("li", {}, h("span", "td-proj-num", pad(i)), h("div", {}, h("h3", {}, c.title), h("p", {}, c.body)))))]);

export const ticks = (items: PageNode[][], dark = false) =>
  h("ul", dark ? "sd-dark-ticks" : "sv2-ticks", items.map((c) =>
    h("li", {},
      h("span", { className: dark ? "sd-dark-tick-dot" : "sv2-tick-dot", "aria-hidden": "true" }, icon("Check", dark ? 12 : 13, 3)),
      h("span", {}, c))));

export function table(rows: PageNode[][][]): PageNode {
  const [head, ...body] = rows;
  return reveal("tr-matrix-wrap", [h("table", "tr-matrix",
    h("thead", {}, h("tr", {}, head.map((c) => h("th", { scope: "col" }, c)))),
    h("tbody", {}, body.map((r) =>
      h("tr", {}, r.map((c, i) => h(i ? "td" : "th", i ? {} : { scope: "row" }, c))))))]);
}

export function faq(title: string, items: [string, string][], tone: Tone): PageNode {
  return h("section", `sv2-sec${tone === "white" ? " is-white" : ""}`,
    h("div", "sv2-wrap sv2-split is-faq",
      h("div", "sv2-stick", heading(title)),
      h("Faq", { items })));
}

export function workflow(title: string, steps: { title: string; description: string }[], leadText = "", footnote = ""): PageNode {
  const [a, b] = accent(title);
  const ICON = ["upload", "review", "calc", "review", "deliver"];
  return h("Workflow", {
    id: "how-it-works", eyebrow: "WORKFLOW", indexLabel: "STEP BY STEP",
    heading: a.trim(), accentText: b, lead: leadText, footnote,
    ctaLabel: "Get My Free Quote", ctaHref: "#quote",
    steps: steps.map((s, i) => ({ ...s, metric: "", icon: i === steps.length - 1 ? "deliver" : ICON[i] })),
    barLabels: steps.map((_, i) => `STEP ${i + 1}`),
  });
}

/** Two short text sections side by side; the second is the dark panel. */
export function pair(left: PageNode[], right: PageNode[], tone: Tone): PageNode {
  return h("section", `sv2-sec${tone === "white" ? " is-white" : ""}`,
    h("div", "sv2-wrap sv2-split is-even", reveal("", left), reveal("sv2-cost-panel", right)));
}

export function quote(title: string, copy: PageNode[][], submitLabel: string, defaultService: string): PageNode {
  return h("section", { id: "quote", className: "sv2-sec is-dark sv2-quote-sec" },
    grid(),
    h("div", "sv2-wrap sv2-split",
      h("div", {},
        heading(title, true),
        ...copy.map((p) => h("p", "sv2-dark-copy", p)),
        h("div", "sv2-reach",
          h("a", { href: business.tel }, icon("Phone", 15, 2.2), h("span", {}, business.phone)),
          h("a", { href: `mailto:${business.email}` }, icon("Mail", 15, 2.2), h("span", {}, business.email)))),
      h("QuoteForm", { defaultService, submitLabel })));
}

export const figure = (p: Photo) =>
  h("figure", "rt-img", h("Image", { ...p, sizes: "(max-width: 900px) 92vw, 860px" }));

export const richText = (tone: Tone, kids: PageNode[]) => section(tone, [h("div", "rt-body", kids)]);

const card = (n: number): Card => ({ title: [`Card title ${n}`], body: ["Write a short description here."] });

/** "Add section" menu in the editor. */
export const TEMPLATES: { name: string; hint: string; make: () => PageNode }[] = [
  { name: "Free text (like Word)", hint: "Headings, lists, tables and photos", make: () => richText("cream", [h("h2", {}, "New heading"), h("p", {}, "Start writing here.")]) },
  { name: "Cards", hint: "Numbered cards", make: () => section("cream", [heading("New cards section"), lead(["A short introduction."]), coverCards([card(1), card(2), card(3)])]) },
  { name: "Dark cards", hint: "Cards on a dark background", make: () => section("dark", [heading("New dark section", true), darkCards([card(1), card(2)])]) },
  { name: "Four columns", hint: "Short points side by side", make: () => section("white", [heading("New columns section"), columns([card(1), card(2), card(3), card(4)])]) },
  { name: "Tick list", hint: "Checklist", make: () => section("cream", [heading("New checklist"), ticks([["First point"], ["Second point"], ["Third point"]])]) },
  { name: "Table", hint: "Rows and columns", make: () => section("white", [heading("New table"), table([[["Item"], ["Unit"], ["How we measure it"]], [["Row 1"], ["Text"], ["Text"]], [["Row 2"], ["Text"], ["Text"]]])]) },
  { name: "Steps", hint: "Animated workflow, 3 to 5 steps", make: () => workflow("How it works", [1, 2, 3].map((n) => ({ title: `Step ${n}`, description: "Describe this step." }))) },
  { name: "FAQ", hint: "Questions and answers", make: () => faq("Common questions", [["First question?", "Write the answer."], ["Second question?", "Write the answer."]], "white") },
  { name: "Quote form", hint: "Contact details and form", make: () => quote("Send us your plans", [["We’ll reply with a fixed price and a delivery date."]], "Get My Free Quote", "Construction Bid Estimating") },
];
