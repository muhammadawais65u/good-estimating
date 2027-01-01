import type { PageNode, Props } from "./doc";

/** Browser-only: HTML elements → page content. sanitizeDoc() has the final say on what is kept. */

const DROP = new Set(["script", "style", "meta", "link", "title", "head", "template", "iframe", "object"]);
const STYLES = ["top", "left", "right", "bottom", "marginTop", "marginBottom", "maxWidth", "textAlign", "fontSize"] as const;

const text = (el: Element, key: string) =>
  (el.querySelector(`[data-f="${key}"]`)?.textContent ?? "").replace(/\s+/g, " ").trim();

function attrs(el: HTMLElement): Props {
  const p: Props = {};
  const cls = [...el.classList].filter((c) => !c.startsWith("pe-")).join(" ");
  if (cls) p.className = cls;
  for (const a of ["id", "href", "target", "scope", "aria-hidden", "aria-label", "data-accent"]) {
    const v = el.getAttribute(a);
    if (v !== null) p[a] = v;
  }
  if (el instanceof HTMLTableCellElement) {
    p.colSpan = el.colSpan;
    p.rowSpan = el.rowSpan;
  }
  const style: Record<string, string> = {};
  for (const k of STYLES) if (el.style[k]) style[k] = el.style[k];
  if (Object.keys(style).length) p.style = style;
  return p;
}

export function nodesFromDom(parent: Node): PageNode[] {
  return [...parent.childNodes].flatMap((n): PageNode[] => {
    if (n.nodeType === Node.TEXT_NODE) {
      const s = (n.textContent ?? "").replace(/\u00a0/g, " ");
      return s ? [s] : [];
    }
    if (!(n instanceof HTMLElement || n instanceof SVGElement)) return [];
    const tag = n.tagName.toLowerCase();
    if (DROP.has(tag)) return [];

    const raw = n.getAttribute("data-n");
    if (raw) return [componentFromDom(n as HTMLElement, JSON.parse(raw), tag)];
    if (!(n instanceof HTMLElement)) return [];
    if (tag === "img") {
      const img = n as HTMLImageElement;
      return [{
        t: "Image",
        p: {
          src: img.getAttribute("src") ?? "",
          alt: img.alt,
          width: Number(img.dataset.w) || img.naturalWidth || 1200,
          height: Number(img.dataset.h) || img.naturalHeight || 800,
          sizes: "(max-width: 900px) 92vw, 860px",
        },
      }];
    }
    return [{ t: tag, p: attrs(n), c: nodesFromDom(n) }];
  });
}

function componentFromDom(el: HTMLElement, { t, p }: { t: string; p: Props }, tag: string): PageNode {
  const items = () => [...el.querySelectorAll<HTMLElement>("[data-item]")];
  switch (t) {
    case "Image":
    case "Icon":
      return { t, p };
    case "MagneticButton":
      return { t, p, c: nodesFromDom(el) };
    case "Breadcrumbs":
      return { t, p: { ...p, label: text(el, "label") } };
    case "QuoteForm":
      return { t, p: { ...p, submitLabel: text(el, "submitLabel") } };
    case "Faq":
      return { t, p: { items: items().map((i) => [text(i, "q"), text(i, "a")]) } };
    case "Workflow": {
      const out: Props = { ...p, ctaHref: el.querySelector(".proc-cta-primary")?.getAttribute("href") };
      for (const k of ["eyebrow", "indexLabel", "heading", "accentText", "lead", "ctaLabel", "footnote"]) out[k] = text(el, k);
      out.steps = items().map((i, n) => ({
        ...JSON.parse(i.dataset.item || "{}"),
        // "STEP 02" labels follow the order; custom labels stay.
        tag: /^step \d+$/i.test(text(i, "tag")) ? `STEP ${String(n + 1).padStart(2, "0")}` : text(i, "tag"),
        title: text(i, "title"),
        description: text(i, "description"),
        metric: text(i, "metric"),
      }));
      out.barLabels = items().map((i) => text(i, "bar"));
      return { t, p: out };
    }
    default: // animated wrappers: the live element holds tag, classes and style
      return { t, p: { ...p, ...attrs(el), as: tag }, c: nodesFromDom(el) };
  }
}
