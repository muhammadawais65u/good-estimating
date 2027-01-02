/**
 * Content model for editable pages. Client-safe.
 *
 * A page is a tree of plain HTML elements plus a few named site components
 * (animations, photos, FAQ, workflow, quote form). sanitizeDoc() is the only
 * way in: the server runs it on every save, so stored content can only hold
 * the tags, attributes and links allowed here.
 */
import { ICON_NAMES } from "./icons";

export type Props = Record<string, unknown>;
export type PageNode = string | { t: string; p?: Props; c?: PageNode[] };
export type PageDoc = {
  v: 1;
  cls: string;
  seo: { title: string; description: string };
  nodes: PageNode[];
};

const TAGS = new Set(
  ("div section article span p h1 h2 h3 h4 h5 h6 ul ol li strong em u s a br hr " +
    "table thead tbody tr th td figure figcaption blockquote small sub sup details summary").split(" "),
);
const ALIAS: Record<string, string> = { b: "strong", i: "em", strike: "s", del: "s" };
const VOID = new Set(["br", "hr"]);
const NO_TEXT = new Set(["table", "thead", "tbody", "tr", "ul", "ol"]);
const BLOCK = new Set(
  "div section article p h1 h2 h3 h4 h5 h6 ul ol table figure blockquote details hr".split(" "),
);

/** Wrappers that render `as` tag + children; the rest render from props only. */
export const WRAPPERS = new Set(["TextReveal", "ScrollFillText", "Reveal"]);
const LEAVES = new Set(["Image", "Icon", "Breadcrumbs", "Faq", "Workflow", "QuoteForm"]);

const STYLE_KEYS = new Set([
  "top", "left", "right", "bottom", "marginTop", "marginBottom",
  "maxWidth", "textAlign", "fontSize",
]);

const MAX_NODES = 12000;
const MAX_DEPTH = 40;

export const SERVICE_OPTIONS = [
  "Construction Bid Estimating",
  "Quantity & Material Takeoffs",
  "Construction Cost Estimating",
  "Preliminary & Conceptual Estimates",
  "Bid Management Support",
  "MEP Estimating",
  "I'm not sure yet",
];

const str = (v: unknown, max = 2000) =>
  typeof v === "string" ? v.slice(0, max) : typeof v === "number" ? String(v) : "";
const int = (v: unknown, fallback: number, max = 6000) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n > 0 && n <= max ? n : fallback;
};

export function safeHref(v: unknown): string | undefined {
  // Browsers ignore control characters and spaces in schemes, so drop them first.
  const s = str(v).replace(/[\u0000-\u0020\u007f]/g, "");
  return /^(https?:\/\/|mailto:|tel:|#|\/(?![/\\]))/i.test(s) ? s : undefined;
}

/** Only files on this site: public/ images and /media/ uploads. */
export function safeSrc(v: unknown): string | undefined {
  const s = str(v);
  return /^\/(?!\/)[\w\-./%]+$/.test(s) && !s.includes("..") ? s : undefined;
}

function cleanStyle(v: unknown) {
  if (!v || typeof v !== "object") return undefined;
  const out: Record<string, string | number> = {};
  for (const [k, val] of Object.entries(v)) {
    if (!STYLE_KEYS.has(k)) continue;
    if (typeof val === "number" && Number.isFinite(val)) out[k] = val;
    else if (typeof val === "string" && /^[\w\s.%-]{1,30}$/.test(val)) out[k] = val;
  }
  return Object.keys(out).length ? out : undefined;
}

function common(p: Props): Props {
  const out: Props = {};
  const cls = str(p.className, 300).trim();
  if (cls && /^[\w\s-]+$/.test(cls)) out.className = cls;
  const id = str(p.id, 80);
  if (/^[A-Za-z][\w-]*$/.test(id)) out.id = id;
  const style = cleanStyle(p.style);
  if (style) out.style = style;
  if (String(p["aria-hidden"]) === "true") out["aria-hidden"] = "true";
  if (p["aria-label"]) out["aria-label"] = str(p["aria-label"], 200);
  if (p["data-accent"] !== undefined) out["data-accent"] = "true";
  return out;
}

function elementProps(tag: string, p: Props): Props {
  const out = common(p);
  if (tag === "a") {
    const href = safeHref(p.href);
    if (href) out.href = href;
    if (p.target === "_blank") {
      out.target = "_blank";
      out.rel = "noopener";
    }
  }
  if (tag === "th" || tag === "td") {
    if (p.scope === "row" || p.scope === "col") out.scope = p.scope;
    for (const k of ["colSpan", "rowSpan"]) {
      const n = int(p[k], 1, 50);
      if (n > 1) out[k] = n;
    }
  }
  return out;
}

function leafProps(t: string, p: Props): Props | null {
  switch (t) {
    case "Image": {
      const src = safeSrc(p.src);
      if (!src) return null;
      const out: Props = {
        src,
        alt: str(p.alt, 300),
        width: int(p.width, 1200),
        height: int(p.height, 800),
      };
      const cls = common({ className: p.className }).className;
      if (cls) out.className = cls;
      if (p.sizes) out.sizes = str(p.sizes, 200);
      if (p.quality) out.quality = int(p.quality, 75, 100);
      if (p.priority === true) out.priority = true;
      if (p.unoptimized === true || src.endsWith(".svg")) out.unoptimized = true;
      return out;
    }
    case "Icon":
      return ICON_NAMES.includes(str(p.name))
        ? { name: p.name, size: int(p.size, 18, 200), strokeWidth: Number(p.strokeWidth) || 2 }
        : null;
    case "Breadcrumbs": {
      const parent = p.parent as Props | undefined;
      return {
        label: str(p.label, 120) || "Page",
        path: safeHref(p.path) ?? "/",
        ...(parent
          ? { parent: { label: str(parent.label, 120), path: safeHref(parent.path) ?? "/" } }
          : {}),
      };
    }
    case "Faq": {
      const items = (Array.isArray(p.items) ? p.items : [])
        .filter(Array.isArray)
        .slice(0, 60)
        .map((i) => [str(i[0], 500).trim(), str(i[1], 5000).trim()])
        .filter(([q]) => q);
      return items.length ? { items } : null;
    }
    case "Workflow": {
      const raw = (Array.isArray(p.steps) ? p.steps : []).slice(0, 5) as Props[];
      if (raw.length < 3) return null;
      const n = raw.length;
      const ICON = ["upload", "review", "calc", "deliver"];
      const steps = raw.map((s, i) => {
        const bars = Array.isArray(s.bars) ? s.bars.map(Number) : [];
        return {
          num: String(i + 1).padStart(2, "0"),
          tag: str(s.tag, 40) || `STEP ${String(i + 1).padStart(2, "0")}`,
          title: str(s.title, 200),
          description: str(s.description, 1000),
          metric: str(s.metric, 120),
          percent: Math.round(((i + 1) / n) * 100),
          icon: ICON.includes(str(s.icon)) ? s.icon : "review",
          bars:
            bars.length === n && bars.every((b) => b >= 0 && b <= 100)
              ? bars
              : raw.map((_, j) => (j <= i ? 94 : 30)),
        };
      });
      const labels = Array.isArray(p.barLabels) ? p.barLabels : [];
      const out: Props = {
        steps,
        barLabels: raw.map((_, i) => str(labels[i], 30) || `STEP ${i + 1}`),
        ctaHref: safeHref(p.ctaHref) ?? "#quote",
        id: common({ id: p.id }).id ?? "how-it-works",
      };
      for (const k of ["eyebrow", "indexLabel", "heading", "accentText", "lead", "ctaLabel", "footnote"]) {
        // Empty strings stay: they stop the component falling back to its default copy.
        out[k] = str(p[k], 600);
      }
      return out;
    }
    case "QuoteForm":
      return {
        defaultService: SERVICE_OPTIONS.includes(str(p.defaultService))
          ? p.defaultService
          : SERVICE_OPTIONS[0],
        submitLabel: str(p.submitLabel, 60) || "Get My Free Quote",
      };
  }
  return null;
}

function wrapperProps(p: Props): Props {
  const out = common(p);
  const as = str(p.as, 10);
  if (TAGS.has(as) && !VOID.has(as)) out.as = as;
  if (/^[a-z-]{1,20}$/.test(str(p.variant))) out.variant = p.variant;
  if (p.staggerChildren === true) out.staggerChildren = true;
  if (p.scroll === false) out.scroll = false;
  if (typeof p.delay === "number" && p.delay >= 0 && p.delay < 5) out.delay = p.delay;
  return out;
}

const hasBlock = (nodes: PageNode[]): boolean =>
  nodes.some((n) => typeof n !== "string" && (BLOCK.has(n.t) || hasBlock(n.c ?? [])));

function cleanNodes(
  input: unknown,
  ctx: { count: number },
  depth: number,
  inLink: boolean,
  parent: string,
): PageNode[] {
  if (!Array.isArray(input) || depth > MAX_DEPTH) return [];
  const out: PageNode[] = [];
  for (const raw of input) {
    if (++ctx.count > MAX_NODES) throw new Error("This page is too large to save.");
    if (typeof raw === "string") {
      const s = raw.replace(/[\u0000-\u0008\u200b\ufeff]/g, "");
      if (s && !(NO_TEXT.has(parent) && !s.trim())) out.push(s);
      continue;
    }
    if (!raw || typeof raw !== "object" || typeof raw.t !== "string") continue;
    const p: Props = raw.p && typeof raw.p === "object" ? raw.p : {};
    const t = ALIAS[raw.t] ?? raw.t;

    if (LEAVES.has(t)) {
      const props = leafProps(t, p);
      if (props) out.push({ t, p: props });
      continue;
    }
    const kids = (link = inLink, tag = t) => cleanNodes(raw.c, ctx, depth + 1, link, tag);
    if (t === "MagneticButton") {
      const el = kids().filter((n) => typeof n !== "string");
      if (el.length) out.push({ t, p: { fill: p.fill === "accent" ? "accent" : "dark" }, c: el });
    } else if (WRAPPERS.has(t)) {
      const props = wrapperProps(p);
      out.push({ t, p: props, c: kids(inLink, str(props.as)) });
    } else if (TAGS.has(t)) {
      if (VOID.has(t)) {
        out.push({ t });
      } else if (t === "a" && (inLink || (!safeHref(p.href) && !p.className))) {
        out.push(...kids()); // nested or dead link: keep its text
      } else {
        const c = kids(inLink || t === "a");
        // <p> can't hold lists, tables etc.; the browser would split it.
        out.push({ t: t === "p" && hasBlock(c) ? "div" : t, p: elementProps(t, p), c });
      }
    } else {
      out.push(...kids()); // unknown tag: keep its text
    }
  }
  return out;
}

export function sanitizeDoc(input: unknown): PageDoc {
  const d = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const seo = (d.seo && typeof d.seo === "object" ? d.seo : {}) as Props;
  const nodes = cleanNodes(d.nodes, { count: 0 }, 0, false, "").filter((n) => typeof n !== "string");
  if (!nodes.length) throw new Error("The page is empty.");
  return {
    v: 1,
    cls: ["services-page", "trades-page"].includes(str(d.cls)) ? str(d.cls) : "",
    seo: {
      title: str(seo.title, 200).trim(),
      description: str(seo.description, 400).trim(),
    },
    nodes,
  };
}

/** Every question/answer on the page, for FAQ structured data. */
export function collectFaqs(nodes: PageNode[]): [string, string][] {
  return nodes.flatMap((n) =>
    typeof n === "string"
      ? []
      : n.t === "Faq"
        ? ((n.p?.items ?? []) as [string, string][])
        : collectFaqs(n.c ?? []),
  );
}
