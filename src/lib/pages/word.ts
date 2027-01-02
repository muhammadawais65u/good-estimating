/**
 * Browser-only: turns a page written in Word into a designed page.
 *
 * Reads the Good Estimating content format (SEO table, SECTION LABEL, H1/H2/H3,
 * BUTTON, Q./A., LINK TO) and also plain Word files that only use heading
 * styles. Rules decide the layout; the writer's text is copied as it is.
 */
import { SERVICE_OPTIONS, type PageDoc, type PageNode } from "./doc";
import { nodesFromDom } from "./dom";
import * as S from "./sections";
import { uploadPhoto, type Media } from "./upload";

export type WordPage = { name: string; path: string; doc: PageDoc; notes: string[] };

type Block =
  | { k: "p"; c: PageNode[]; text: string }
  | { k: "ul" | "ol"; items: PageNode[][]; texts: string[] }
  | { k: "table"; rows: PageNode[][][] }
  | { k: "h3"; text: string; body: PageNode[][] }
  | { k: "img"; photo: S.Photo }
  | { k: "btn"; label: string };
type Section = { title: string; blocks: Block[] };

const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const LABEL = /^(section label|button|link to|hidden for now|h[1-4]|q\.|a\.)\s*/i;

/** Inline content without the writer's label ("H2", "A." …). */
function inline(el: Element): PageNode[] {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll("img").forEach((i) => i.remove());
  const first = copy.querySelector("strong");
  if (first && LABEL.test(clean(first.textContent)) && clean(copy.textContent).startsWith(clean(first.textContent))) {
    first.textContent = clean(first.textContent).replace(LABEL, "");
    if (!first.textContent) first.remove();
  }
  const nodes = nodesFromDom(copy).flatMap((n) =>
    typeof n !== "string" && n.t === "p" ? (n.c ?? []) : [n]);
  if (typeof nodes[0] === "string") nodes[0] = nodes[0].trimStart();
  return nodes.filter((n) => n !== "");
}

/**
 * "**Foundations:** spread footings" → title + text. Without a colon the bold
 * words belong to the sentence, so the text keeps the whole sentence.
 */
function asCard(el: Element): S.Card | null {
  const first = el.firstElementChild;
  if (first?.tagName !== "STRONG" || el.firstChild !== first) return null;
  const title = clean(first.textContent).replace(/[:.]$/, "");
  const all = inline(el);
  const nodes = all.slice(1);
  if (typeof nodes[0] !== "string") return null;
  if (!/[:.]$/.test(clean(first.textContent)) && !/^\s*[:.]/.test(nodes[0])) {
    return title ? { title: [title], body: [`${title}${nodes[0]}`, ...nodes.slice(1)] } : null;
  }
  const body = nodes[0].replace(/^[\s:.]+/, "");
  nodes[0] = body.charAt(0).toUpperCase() + body.slice(1);
  return title && body ? { title: [title], body: nodes } : null;
}

const slugOf = (s: string) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const firstSentence = (s: string): [string, string] => {
  const m = s.match(/^(.+?[.!?])\s+(.+)$/);
  return m ? [m[1].replace(/\.$/, ""), m[2]] : [s.replace(/\.$/, ""), ""];
};

export async function pageFromWord(
  file: File,
  photo: File,
  kind: "service" | "trade",
  livePaths: string[],
): Promise<WordPage> {
  const mammoth = (await import("mammoth")).default;
  const pictures = new Map<string, Media>();
  const notes: string[] = [];
  let html: string;
  try {
    const result = await mammoth.convertToHtml(
      { arrayBuffer: await file.arrayBuffer() },
      {
        convertImage: mammoth.images.imgElement(async (image) => {
          try {
            const bytes = await image.readAsArrayBuffer();
            const m = await uploadPhoto(new Blob([bytes], { type: image.contentType }), `${file.name} photo`);
            pictures.set(m.src, m);
            return { src: m.src };
          } catch {
            notes.push("One picture inside the Word file could not be read and was left out.");
            return { src: "" };
          }
        }),
      },
    );
    html = result.value;
  } catch {
    throw new Error("This Word file could not be read. Save it as .docx in Word and try again.");
  }

  const body = new DOMParser().parseFromString(html, "text/html").body;
  const meta = new Map<string, string>();
  const pageLabels = /^(meta title|meta description|page url|main image alt text|main keyword|also use)$/i;
  const coded = [...body.children].some((el) => /^H1\s/.test(clean(el.textContent)));

  let name = "";
  let label = "";
  let title = "";
  const intro: PageNode[][] = [];
  const heroButtons: string[] = [];
  const sections: Section[] = [];
  let related: { label: string; href: string }[] = [];
  let question = "";
  const faqs = new Map<Section, [string, string][]>();

  for (const el of body.children) {
    const txt = clean(el.textContent);
    const tag = el.tagName;
    const current = sections.at(-1);

    for (const img of el.querySelectorAll("img")) {
      const m = pictures.get(img.getAttribute("src") ?? "");
      if (m && current) current.blocks.push({ k: "img", photo: { src: m.src, alt: img.alt, width: m.width, height: m.height } });
      else if (m) notes.push("A picture before the first section was left out; the main photo is used there.");
    }
    if (!txt) continue;

    if (tag === "TABLE") {
      const rows = [...(el as HTMLTableElement).rows];
      const seo = rows.filter((r) => pageLabels.test(clean(r.cells[0]?.textContent)));
      if (seo.length) {
        for (const r of seo) meta.set(clean(r.cells[0].textContent).toLowerCase(), clean(r.cells[1]?.textContent));
      } else {
        current?.blocks.push({
          k: "table",
          // Header and first-column cells are styled bold by the design already.
          rows: rows.map((r, ri) => [...r.cells].map((c, ci) => (ri && ci ? inline(c) : [clean(c.textContent)]))),
        });
      }
      continue;
    }

    if (/^H[1-6]$/.test(tag)) {
      let level = Number(tag[1]);
      const code = txt.match(/^H([1-4])\s+/);
      const t = txt.replace(/^H[1-4]\s+/, "");
      if (code) level = Number(code[1]);
      else if (coded) { // the file's own title
        name ||= t;
        continue;
      }
      if (level === 1 && !title) title = t;
      else if (level <= 2) sections.push({ title: t, blocks: [] });
      else if (current) current.blocks.push({ k: "h3", text: t, body: [] });
      else sections.push({ title: t, blocks: [] });
      continue;
    }

    if (tag === "P") {
      const mark = txt.match(LABEL)?.[1].toLowerCase();
      const rest = txt.replace(LABEL, "");
      if (mark === "section label") { label = rest; continue; }
      if (mark === "button") {
        if (!current) heroButtons.push(rest);
        else current.blocks.push({ k: "btn", label: rest });
        continue;
      }
      if (mark === "hidden for now") {
        if (current) {
          notes.push(`"${current.title}" is marked "hidden for now" in the Word file, so it was left out.`);
          sections.pop();
          sections.push({ title: "", blocks: [] }); // swallows the rest of that part
        }
        continue;
      }
      if (mark === "link to") {
        related = [...txt.matchAll(/(?:^link to\s+|·\s*)([^(·]+?)\s*\((\/[^)\s]+)\)/gi)].map((m) => ({ label: m[1], href: m[2] }));
        continue;
      }
      if (mark === "q." && current) { question = rest; continue; }
      if (mark === "a." && current && question) {
        faqs.set(current, [...(faqs.get(current) ?? []), [question, rest]]);
        question = "";
        continue;
      }
      const c = inline(el);
      const last = current?.blocks.at(-1);
      const list = current && faqs.get(current);
      if (!current) { if (title || !coded) intro.push(c); }
      else if (list && !current.blocks.length) list[list.length - 1][1] += ` ${txt}`; // answer's second paragraph
      else if (last?.k === "h3") last.body.push(c);
      else current.blocks.push({ k: "p", c, text: txt });
      continue;
    }

    if ((tag === "UL" || tag === "OL") && current) {
      const lis = [...el.children];
      const last = current.blocks.at(-1);
      const cards = lis.map(asCard);
      if (last?.k === "h3") last.body.push(...lis.map(inline));
      else if (tag === "UL" && lis.length > 1 && cards.every(Boolean)) {
        cards.forEach((c) => current.blocks.push({ k: "h3", text: clean(c!.title.join("")), body: [c!.body] }));
      } else {
        current.blocks.push({ k: tag === "UL" ? "ul" : "ol", items: lis.map(inline), texts: lis.map((l) => clean(l.textContent)) });
      }
    }
  }

  title ||= name || clean(file.name.replace(/\.docx$/i, "").replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " "));
  name ||= title;
  const all = sections.filter((s) => s.title && (s.blocks.length || faqs.has(s)));
  if (!all.length) {
    throw new Error("No sections were found. Use Word's Heading 2 style for each section title.");
  }

  // ---- Layout ----
  // "https://[your-domain]/services/masonry-estimating-services/" → its path
  const fromUrl = meta.get("page url")?.match(/^(?:https?:\/\/[^/]+)?(\/[a-z0-9/-]*)$/i)?.[1];
  const path = (fromUrl ?? `/services/${slugOf(name)}`).toLowerCase().replace(/\/?$/, "/");
  const parent = kind === "trade" ? { label: "Trades", path: "/trades/" } : { label: "Services", path: "/services/" };

  const plain = (s: Section) => !faqs.has(s) && s.blocks.every((b) => b.k === "p" || b.k === "ul" || b.k === "btn");
  const closing = all.at(-1)!;
  const isClosing = all.length > 1 && !faqs.has(closing) && closing.blocks.every((b) => b.k === "p" || b.k === "btn");
  const closingButton = isClosing ? closing.blocks.findLast((b) => b.k === "btn") : undefined;
  const main = isClosing ? all.slice(0, -1) : all;

  const nodes: PageNode[] = [];
  let light: S.Tone = "white";
  let darkUsed = false;
  let coverUsed = false;
  const tone = () => (light = light === "white" ? "cream" : "white");
  const acts = (label: string) => S.h("div", "sv2-acts", S.button(label, S.buttonHref(label)));
  const simple = (s: Section, dark = false): PageNode[] => [
    S.heading(s.title, dark),
    ...s.blocks.map((b) =>
      b.k === "btn" ? acts(b.label) : b.k === "ul" ? S.ticks(b.items, dark) : S.h("p", dark ? {} : "sd-who-copy", b.k === "p" ? b.c : [])),
  ];

  for (let i = 0; i < main.length; i++) {
    const s = main[i];
    const id = i === 0 ? "whats-included" : undefined;
    const list = faqs.get(s);
    if (list) {
      nodes.push(S.faq(s.title, list, tone()));
      continue;
    }
    if (plain(s)) {
      const next = main[i + 1];
      if (i && next && plain(next)) {
        nodes.push(S.pair(simple(s), simple(next, true), tone()));
        i++;
      } else nodes.push(S.section(tone(), simple(s), id));
      continue;
    }

    const ol = s.blocks.find((b) => b.k === "ol");
    const ps = s.blocks.filter((b) => b.k === "p");
    if (ol?.k === "ol" && ol.items.length >= 3 && ol.items.length <= 5 && s.blocks.every((b) => b.k === "ol" || b.k === "p") && s.blocks.filter((b) => b.k === "ol").length === 1) {
      const at = s.blocks.indexOf(ol);
      const join = (from: Block[]) => from.map((b) => (b.k === "p" ? b.text : "")).join(" ");
      nodes.push(S.workflow(
        s.title,
        ol.texts.map((t) => { const [a, b] = firstSentence(t); return { title: a, description: b }; }),
        join(s.blocks.slice(0, at)),
        join(s.blocks.slice(at + 1)),
      ));
      continue;
    }

    const cards: S.Card[] = s.blocks.flatMap((b) =>
      b.k === "h3"
        ? [{ title: [b.text], body: b.body.flatMap((p, n) => (n ? [" ", ...p] : p)) }]
        : []);
    const dark = cards.length >= 2 && cards.length <= 4 && coverUsed && !darkUsed && s.blocks.every((b) => b.k === "h3" || b.k === "p");
    const out: PageNode[] = [S.heading(s.title, dark)];
    let cardsDone = false;
    s.blocks.forEach((b, n) => {
      if (b.k === "p") {
        out.push(dark ? S.h("p", "sv2-dark-copy", b.c) : n === s.blocks.indexOf(ps[0]) && n === 0 ? S.lead(b.c) : S.h("p", "tr-matrix-foot", b.c));
      } else if (b.k === "btn") out.push(acts(b.label));
      else if (b.k === "ul") out.push(S.ticks(b.items));
      else if (b.k === "ol") out.push(S.h("div", "rt-body", S.h("ol", {}, b.items.map((c) => S.h("li", {}, c)))));
      else if (b.k === "table") out.push(S.table(b.rows));
      else if (b.k === "img") out.push(S.figure({ ...b.photo, alt: b.photo.alt || s.title }));
      else if (!cardsDone) {
        cardsDone = true;
        out.push(
          dark ? S.darkCards(cards)
            : cards.length === 4 ? S.columns(cards)
              : coverUsed ? S.ruledList(cards)
                : S.coverCards(cards),
        );
      }
    });
    if (cardsDone) {
      coverUsed = true;
      if (dark) darkUsed = true;
    }
    nodes.push(S.section(dark ? "dark" : tone(), out, id));
  }

  const live = related.filter((r) => livePaths.includes(r.href));
  if (live.length) {
    nodes.push(S.section(tone(), [
      S.heading("Related services"),
      S.h("p", "sd-lead-sub", live.flatMap((r, i) => [
        ...(i ? [" · "] : []),
        S.h("a", { className: "sd-inline-link", href: r.href }, r.label),
      ])),
    ]));
  }
  const missing = related.filter((r) => !livePaths.includes(r.href));
  if (missing.length) {
    notes.push(`Links not added because these pages are not on the website yet: ${missing.map((r) => r.label).join(", ")}.`);
  }

  const key = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  nodes.push(S.quote(
    isClosing ? closing.title : "Send us your plans",
    isClosing
      ? closing.blocks.flatMap((b) => (b.k === "p" ? [b.c] : []))
      : [["We’ll reply with a fixed price and a delivery date."]],
    closingButton?.k === "btn" ? closingButton.label : "Get My Free Quote",
    SERVICE_OPTIONS.find((o) => key(o) === key(name)) ?? "Quantity & Material Takeoffs",
  ));

  const main_photo = await uploadPhoto(photo, photo.name);
  nodes.unshift(S.hero({
    name, path, parent, title, label: label || parent.label, lead: intro, buttons: heroButtons,
    photo: { src: main_photo.src, width: main_photo.width, height: main_photo.height, alt: meta.get("main image alt text") || title },
  }));

  const holders = [...new Set(JSON.stringify(nodes).match(/\[[A-Z][^[\]"{}]{2,80}\]/g) ?? [])];
  if (holders.length) notes.push(`Replace the placeholder text before publishing: ${holders.slice(0, 4).join(", ")}.`);

  const introText = clean(new DOMParser().parseFromString(html, "text/html").querySelector("h1 ~ p, h2 ~ p")?.textContent);
  if (!meta.get("meta title") || !meta.get("meta description")) {
    notes.push("The Word file has no SEO table, so check the Google title and description in Page settings.");
  }
  return {
    name,
    path,
    notes,
    doc: {
      v: 1,
      cls: kind === "trade" ? "trades-page" : "services-page",
      seo: {
        title: meta.get("meta title") || `${title} | Good Estimating`,
        description: meta.get("meta description") || introText.slice(0, 155),
      },
      nodes,
    },
  };
}
