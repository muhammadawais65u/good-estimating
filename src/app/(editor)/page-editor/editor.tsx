"use client";
/* The page being edited is live DOM, not React state: elements kept in state
   are changed in place on purpose, and read back when saving. */
/* eslint-disable react-hooks/immutability */

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowLeft, ArrowUp, Bold, Copy, Eye,
  Highlighter, Image as ImageIcon, Italic, Link2, List, ListOrdered, Plus, Redo2,
  RemoveFormatting, Settings, Strikethrough, Table, Trash2, Underline, Undo2, X,
} from "lucide-react";
import { savePage } from "@/app/actions/pages";
import { safeHref, sanitizeDoc, SERVICE_OPTIONS, type PageDoc, type PageNode, type Props } from "@/lib/pages/doc";
import { nodesFromDom } from "@/lib/pages/dom";
import { ICON_NAMES } from "@/lib/pages/icons";
import { figure, h, TEMPLATES } from "@/lib/pages/sections";
import { uploadPhoto, type Media } from "@/lib/pages/upload";
import { EditView } from "./edit-view";

type Target = { label: string; el: HTMLElement };
type Dialog = "sections" | "settings" | "photos" | null;
type Snapshot = string;

const EDIT = "[contenteditable]";
const TEXT_TAGS = "h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption";
const plainClass = (el: Element) => [...el.classList].filter((c) => !c.startsWith("pe-")).join(" ");

/** Same markup the editor starts with, for new sections and pasted content. */
async function toHtml(nodes: PageNode[]) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  // React adds image preload <link>s, which are not page content.
  return renderToStaticMarkup(<EditView nodes={nodes} />).replace(/<link [^>]*>/g, "");
}

/** Makes every piece of text typeable, without splitting a sentence into parts. */
function enableText(root: Element) {
  for (const el of root.children) {
    if (!(el instanceof HTMLElement) || el.hasAttribute("data-lock")) continue;
    if (el.hasAttribute("data-f")) el.setAttribute("contenteditable", "plaintext-only");
    else if (el.classList.contains("rt-body")) el.setAttribute("contenteditable", "true");
    else {
      const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      const empty = !el.childElementCount && el.matches(TEXT_TAGS);
      const inlineOnly = el.matches("h1,h2,h3,h4,h5,h6,p") && Boolean(el.textContent?.trim()) && !el.querySelector("[data-n],[data-f]");
      if (ownText || empty || inlineOnly) el.setAttribute("contenteditable", "true");
      else enableText(el);
    }
  }
  root.querySelectorAll(".rt-body figure").forEach((f) => f.setAttribute("contenteditable", "false"));
  root.querySelectorAll("details").forEach((d) => { d.open = true; });
}

const isItem = (el: HTMLElement) =>
  el.matches("li,tr,article,details,figure,[data-item]") ||
  (Boolean(plainClass(el)) &&
    [...(el.parentElement?.children ?? [])].some((s) => s !== el && s.tagName === el.tagName && plainClass(s) === plainClass(el)));

function itemName(el: HTMLElement) {
  const is = (selector: string): boolean => el.matches(selector);
  if (is("tr")) return "Row";
  if (is("li")) return "List item";
  if (is("figure")) return "Photo block";
  if (is(".ab-faq-item,details")) return "Question";
  return is(".proc-card") ? "Step" : "Card / item";
}

function Tool({ label, onRun, disabled, children }: { label: string; onRun: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      className="pe-tool"
      title={label}
      aria-label={label}
      disabled={disabled}
      // Keeps the text selection while a tool is clicked.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onRun}
    >
      {children}
    </button>
  );
}

type Mark = { at: number; start: boolean };

/** The selection as text positions, which survive Chrome rebuilding the text nodes. */
function textMarks(host: Element): [Mark, Mark] | null {
  const s = window.getSelection();
  if (!s?.rangeCount) return null;
  const range = s.getRangeAt(0);
  const mark = (node: Node, offset: number): Mark | null => {
    if (node.nodeType !== Node.TEXT_NODE) return null;
    const before = document.createRange();
    before.setStart(host, 0);
    before.setEnd(node, offset);
    return { at: before.toString().length, start: offset === 0 };
  };
  const from = mark(range.startContainer, range.startOffset);
  const to = mark(range.endContainer, range.endOffset);
  return from && to && [from, to];
}

function selectMarks(host: Element, marks: [Mark, Mark]) {
  const find = ({ at, start }: Mark): [Node, number] | null => {
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    for (let seen = 0; walker.nextNode(); ) {
      const node = walker.currentNode as Text;
      if (start ? at < seen + node.length : at <= seen + node.length) return [node, at - seen];
      seen += node.length;
    }
    return null;
  };
  const [from, to] = [find(marks[0]), find(marks[1])];
  if (from && to) window.getSelection()?.setBaseAndExtent(...from, ...to);
}

export function PageEditor({ path, name, rev: firstRev, live: firstLive, doc, links }: {
  path: string; name: string; rev: number; live: boolean; doc: PageDoc; links: string[];
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const undo = useRef<Snapshot[]>([]);
  const redo = useRef<Snapshot[]>([]);
  const lastTyping = useRef(0);
  const rev = useRef(firstRev);
  const photoFor = useRef<"replace" | "insert">("insert");

  const [ready, setReady] = useState(false);
  const [targets, setTargets] = useState<Target[]>([]);
  const [active, setActive] = useState(0);
  const [caret, setCaret] = useState<Range | null>(null);
  const [, redraw] = useState(0);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [seo, setSeo] = useState(doc.seo);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [live, setLive] = useState(firstLive);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [library, setLibrary] = useState<Media[]>([]);

  const target = targets[active]?.el as HTMLElement | undefined;
  const section = targets[0]?.el;
  const host = targets.map((t) => t.el).findLast((e) => e.matches(EDIT));
  const image = targets.map((t) => t.el).findLast((e) => e.matches("img")) as HTMLImageElement | undefined;
  const link = targets.at(-1)?.el.closest<HTMLAnchorElement>("a") ?? null;
  const rich = Boolean(host?.classList.contains("rt-body"));
  const fields = host?.getAttribute("contenteditable") === "plaintext-only";

  /* ---------- history ---------- */
  const snapshot = useCallback(() => {
    undo.current.push(canvas.current!.innerHTML);
    if (undo.current.length > 80) undo.current.shift();
    redo.current = [];
    setDirty(true);
  }, []);

  const clearSelection = useCallback(() => {
    canvas.current?.querySelectorAll(".pe-on").forEach((e) => e.classList.remove("pe-on"));
    setTargets([]);
  }, []);

  const travel = useCallback((from: Snapshot[], to: Snapshot[]) => {
    const html = from.pop();
    if (html === undefined || !canvas.current) return;
    to.push(canvas.current.innerHTML);
    canvas.current.innerHTML = html;
    lastTyping.current = 0;
    clearSelection();
    setDirty(true);
  }, [clearSelection]);

  /* ---------- selection ---------- */
  const select = useCallback((from: HTMLElement, prefer?: "section" | "last") => {
    const root = canvas.current!;
    if (!root.contains(from) || from === root) return;
    const chain: HTMLElement[] = [];
    for (let e: HTMLElement | null = from; e && e !== root; e = e.parentElement) chain.unshift(e);
    const top = chain[0];
    const editable = chain.find((e) => e.matches(EDIT));
    const list: Target[] = [{ label: "Section", el: top }];
    for (const e of chain.slice(1)) {
      if (e.hasAttribute("data-lock")) break;
      if (e.matches("img,svg[data-n]")) list.push({ label: e.matches("img") ? "Photo" : "Icon", el: e });
      else if (isItem(e) && !e.matches("th,td")) list.push({ label: itemName(e), el: e });
      else if (e === editable) list.push({ label: "Text", el: e });
    }
    root.querySelectorAll(".pe-on").forEach((e) => e.classList.remove("pe-on"));
    const index = prefer === "section" ? 0 : list.length - 1;
    list[index].el.classList.add("pe-on");
    setTargets(list);
    setActive(index);
  }, []);

  function choose(i: number) {
    canvas.current!.querySelectorAll(".pe-on").forEach((e) => e.classList.remove("pe-on"));
    targets[i].el.classList.add("pe-on");
    setActive(i);
  }

  /* ---------- start ---------- */
  useEffect(() => {
    let cancelled = false;
    toHtml(doc.nodes).then((html) => {
      if (cancelled || !canvas.current) return;
      canvas.current.innerHTML = html;
      enableText(canvas.current);
      document.execCommand("defaultParagraphSeparator", false, "p");
      document.execCommand("styleWithCSS", false, "false");
      const saved = sessionStorage.getItem(`import-notes:${path}`);
      if (saved) {
        sessionStorage.removeItem(`import-notes:${path}`);
        setNotes(JSON.parse(saved));
      }
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [doc, path]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Remember the caret, so a dialog (link, photo) can act where it was.
  useEffect(() => {
    const keep = () => {
      const s = window.getSelection();
      if (s?.rangeCount && canvas.current?.contains(s.anchorNode)) {
        setCaret(s.getRangeAt(0).cloneRange());
      }
    };
    document.addEventListener("selectionchange", keep);
    return () => document.removeEventListener("selectionchange", keep);
  }, []);

  function restoreCaret() {
    const s = window.getSelection();
    if (!caret || !canvas.current?.contains(caret.startContainer)) return false;
    host?.focus({ preventScroll: true });
    s?.removeAllRanges();
    s?.addRange(caret);
    return true;
  }

  /* ---------- saving ---------- */
  const save = useCallback(async (publish: boolean) => {
    setMessage(null);
    let content: PageDoc;
    try {
      content = sanitizeDoc({ ...doc, seo, nodes: nodesFromDom(canvas.current!) });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "Could not read the page." });
      return false;
    }
    setBusy(publish ? "publish" : "save");
    const before = canvas.current!.innerHTML;
    try {
      const res = await savePage({ path, rev: rev.current, doc: JSON.stringify(content), publish });
      if (!res.ok) {
        setMessage({ ok: false, text: res.error });
        return false;
      }
      rev.current = res.rev;
      if (canvas.current!.innerHTML === before) setDirty(false);
      if (publish) setLive(true);
      setMessage({ ok: true, text: publish ? "Published. The website is updated." : "Draft saved. The website is not changed yet." });
      return true;
    } catch {
      setMessage({ ok: false, text: "Could not reach the server. Your text is still here; try again." });
      return false;
    } finally {
      setBusy("");
    }
  }, [doc, path, seo]);

  async function preview() {
    const tab = window.open("about:blank", "_blank");
    const saved = (!dirty && rev.current > 0) || (await save(false));
    if (saved && tab) tab.location.href = `/page-preview/?path=${encodeURIComponent(path)}`;
    else tab?.close();
  }

  /* ---------- text tools ---------- */
  function format(command: string, value?: string) {
    if (!host || fields) return;
    snapshot();
    const isList = /^insert.*List$/.test(command);
    const marks = isList ? textMarks(host) : null;
    document.execCommand(command, false, value);
    if (isList) {
      // Chrome puts the list inside the paragraph and moves the caret; undo both.
      host.querySelectorAll("p > ul, p > ol").forEach((l) => l.parentElement!.replaceWith(...l.parentElement!.childNodes));
      if (marks) selectMarks(host, marks);
    }
    redraw((n) => n + 1);
  }

  /** The block the caret is in: the paragraph inside free text, else the text itself. */
  function block(): HTMLElement | undefined {
    if (!host || !rich) return host;
    let n: Node | null = caret?.startContainer ?? null;
    while (n && n.parentNode !== host) n = n.parentNode;
    return n instanceof HTMLElement ? n : undefined;
  }

  function setTag(tag: string) {
    if (!host || fields) return;
    if (rich) return format("formatBlock", tag);
    if (!host.matches("h1,h2,h3,h4,p")) return;
    snapshot();
    const next = document.createElement(tag);
    for (const a of host.attributes) next.setAttribute(a.name, a.value);
    next.append(...host.childNodes);
    host.replaceWith(next);
    select(next);
  }

  function setStyle(key: "textAlign" | "fontSize", value: string) {
    const b = block();
    if (!b || fields) return;
    snapshot();
    b.style[key] = value;
    redraw((n) => n + 1);
  }

  function highlight() {
    const s = window.getSelection();
    if (!s?.rangeCount || fields || !host) return;
    const on = (s.anchorNode instanceof HTMLElement ? s.anchorNode : s.anchorNode?.parentElement)?.closest(".sv2-accent");
    if (on && host.contains(on)) {
      snapshot();
      on.replaceWith(...on.childNodes);
      return;
    }
    if (s.isCollapsed) {
      setMessage({ ok: false, text: "Select some words first, then make them orange." });
      return;
    }
    const r = s.getRangeAt(0);
    if (!host.contains(r.commonAncestorContainer)) return;
    if (rich && [...host.children].filter((c) => r.intersectsNode(c)).length > 1) {
      setMessage({ ok: false, text: "Select words inside one paragraph." });
      return;
    }
    snapshot();
    const span = document.createElement("span");
    span.className = "sv2-accent";
    span.dataset.accent = "true";
    span.append(r.extractContents());
    r.insertNode(span);
  }

  function addLink() {
    if (!host || fields) return;
    if (window.getSelection()?.isCollapsed && !link) {
      setMessage({ ok: false, text: "Select the words that should become a link first." });
      return;
    }
    const value = window.prompt("Link address (for example /services/ or https://…). Leave empty to remove the link.", link?.getAttribute("href") ?? "");
    if (value === null || !restoreCaret()) return;
    if (!value.trim()) return format("unlink");
    const href = safeHref(value);
    if (!href) return setMessage({ ok: false, text: "Use an address that starts with /, #, https://, mailto: or tel:." });
    if (link && host.contains(link)) {
      snapshot();
      link.setAttribute("href", href);
    } else format("createLink", href);
  }

  async function insertHere(nodes: PageNode[]) {
    const html = await toHtml(nodes);
    if (!host || !rich) return;
    snapshot();
    const holder = document.createElement("div");
    holder.innerHTML = html;
    const at = block();
    const added = [...holder.children];
    if (at && host.contains(at)) at.after(...added);
    else host.append(...added);
    if (!host.lastElementChild?.matches("p")) host.append(Object.assign(document.createElement("p"), { innerHTML: "<br>" }));
    enableText(host.parentElement!);
  }

  /* ---------- blocks ---------- */
  function renumber() {
    canvas.current!.querySelectorAll(".ab-faq-list").forEach((l) =>
      l.querySelectorAll("[data-num]").forEach((n, i) => { n.textContent = String(i + 1).padStart(2, "0"); }));
  }

  function act(what: "copy" | "up" | "down" | "delete") {
    if (!target) return;
    const sibling = what === "up" ? target.previousElementSibling : target.nextElementSibling;
    if ((what === "up" || what === "down") && !sibling) return;
    const steps = target.matches(".proc-card") ? target.parentElement!.children.length : 0;
    if (what === "copy" && steps >= 5) return setMessage({ ok: false, text: "The workflow can show 5 steps at most." });
    if (what === "delete" && steps && steps <= 3) return setMessage({ ok: false, text: "The workflow needs at least 3 steps." });
    if (what === "delete" && target.matches(".ab-faq-item") && target.parentElement!.children.length === 1) {
      return setMessage({ ok: false, text: "To remove the last question, delete the whole section." });
    }
    if (what === "delete" && active === 0 && canvas.current!.children.length === 1) {
      return setMessage({ ok: false, text: "A page needs at least one section." });
    }
    snapshot();
    if (what === "copy") {
      const clone = target.cloneNode(true) as HTMLElement;
      [clone, ...clone.querySelectorAll("[id]")].forEach((e) => e.removeAttribute("id")); // ids are unique
      target.after(clone);
      renumber();
      select(clone, active === 0 ? "section" : undefined);
      clone.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } else if (what === "delete") {
      (target.parentElement?.matches(".mag-btn-host") ? target.parentElement : target).remove();
      renumber();
      clearSelection();
    } else {
      if (what === "up") sibling!.before(target);
      else sibling!.after(target);
      renumber();
      target.scrollIntoView({ block: "nearest", behavior: "smooth" });
      redraw((n) => n + 1);
    }
  }

  function column(add: boolean) {
    const cell = caret?.startContainer.parentElement?.closest<HTMLTableCellElement>("td,th");
    const tableEl = cell?.closest("table");
    if (!cell || !tableEl) return;
    const i = cell.cellIndex;
    if (!add && tableEl.rows[0].cells.length <= 1) return;
    snapshot();
    for (const row of tableEl.rows) {
      const c = row.cells[i];
      if (!c) continue;
      if (!add) c.remove();
      else {
        const n = document.createElement(row.parentElement?.tagName === "THEAD" ? "th" : "td");
        n.textContent = "Text";
        if (host && !rich) n.setAttribute("contenteditable", "true");
        c.after(n);
      }
    }
  }

  async function addSection(make: () => PageNode) {
    const html = await toHtml([make()]);
    snapshot();
    const holder = document.createElement("div");
    holder.innerHTML = html;
    enableText(holder);
    const el = holder.firstElementChild as HTMLElement;
    if (el.id && document.getElementById(el.id)) el.removeAttribute("id");
    if (section && canvas.current!.contains(section)) section.after(el);
    else canvas.current!.append(el);
    setDialog(null);
    select(el, "section");
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  /* ---------- photos ---------- */
  async function openPhotos(mode: "replace" | "insert") {
    photoFor.current = mode;
    setDialog("photos");
    const res = await fetch("/api/media/").catch(() => null);
    if (res?.ok) setLibrary(await res.json());
  }

  function setImage(img: HTMLImageElement, change: Props) {
    const n = JSON.parse(img.dataset.n!) as { t: string; p: Props };
    n.p = { ...n.p, ...change };
    img.dataset.n = JSON.stringify(n);
    if (change.src) {
      img.src = String(change.src);
      img.width = Number(change.width);
      img.height = Number(change.height);
    }
    if (change.alt !== undefined) img.alt = String(change.alt);
  }

  async function placePhoto(m: Media) {
    setDialog(null);
    if (photoFor.current === "replace" && image) {
      snapshot();
      setImage(image, { src: m.src, width: m.width, height: m.height, unoptimized: false });
      redraw((n) => n + 1);
    } else await insertHere([figure({ src: m.src, width: m.width, height: m.height, alt: "" })]);
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy("photo");
    setMessage(null);
    try {
      await placePhoto(await uploadPhoto(file, file.name));
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "The photo could not be uploaded." });
    } finally {
      setBusy("");
    }
  }

  async function paste(e: React.ClipboardEvent) {
    e.preventDefault();
    const data = e.clipboardData;
    const html = data.getData("text/html");
    const photo = [...data.files].find((f) => f.type.startsWith("image/"));
    if (rich && photo && !html) {
      photoFor.current = "insert";
      return upload(photo);
    }
    const plain = data.getData("text/plain");
    snapshot();
    if (!rich || !html) {
      document.execCommand("insertText", false, rich ? plain : plain.replace(/\s*\n\s*/g, " "));
      return;
    }
    // From Word or a web page: keep structure, drop that page's own styling.
    const strip = (n: PageNode): PageNode[] => {
      if (typeof n === "string") return [n.replace(/\s+/g, " ")];
      const c = (n.c ?? []).flatMap(strip);
      if (["Image", "div", "section", "article", "span"].includes(n.t)) return c;
      return [{ t: n.t, p: n.t === "a" ? { href: n.p?.href } : {}, c }];
    };
    const parsed = new DOMParser().parseFromString(html, "text/html").body;
    try {
      const clean = sanitizeDoc({ nodes: [h("div", {}, nodesFromDom(parsed).flatMap(strip))] });
      const markup = await toHtml((clean.nodes[0] as { c: PageNode[] }).c);
      restoreCaret();
      document.execCommand("insertHTML", false, markup);
      // Chrome copies computed sizes onto pasted words; only blocks carry styles here.
      host?.querySelectorAll("span[style],strong[style],em[style],b[style],i[style],u[style],s[style],a[style]")
        .forEach((e) => e.removeAttribute("style"));
    } catch {
      document.execCommand("insertText", false, plain);
    }
  }

  /* ---------- keys & typing ---------- */
  function typing() {
    const now = Date.now();
    if (now - lastTyping.current > 900) snapshot();
    lastTyping.current = now;
  }

  function keys(e: React.KeyboardEvent) {
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && k === "s") {
      e.preventDefault();
      if (!busy) void save(false);
    } else if (mod && (k === "z" || k === "y")) {
      // Inputs in the side panel keep their own undo.
      if ((e.target as Element).matches("input,textarea,select")) return;
      e.preventDefault();
      if (k === "y" || e.shiftKey) travel(redo.current, undo.current);
      else travel(undo.current, redo.current);
    } else if (e.key === "Enter" && !rich && host?.contains(e.target as Node)) {
      e.preventDefault();
      if (!fields) document.execCommand("insertLineBreak");
    }
  }

  const style = block()?.style;
  const tag = (rich ? block() : host)?.tagName.toLowerCase() ?? "";
  const quoteForm = section?.querySelector<HTMLElement>('[data-n*=\'"t":"QuoteForm"\']');
  const inTable = Boolean(caret?.startContainer.parentElement?.closest("td,th") && host);
  const iconEl = target?.matches("svg[data-n]") ? target : null;

  return (
    <div className="pe" onKeyDown={keys}>
      <header className="pe-top">
        <div className="pe-bar">
          <a className="pe-tool" href="/dashboard/pages/" title="Back to pages" aria-label="Back to pages"><ArrowLeft size={18} /></a>
          <div className="pe-name">
            <strong>{name}</strong>
            <small>{path} · {live ? "Live" : "Draft"}{dirty ? " · not saved" : ""}</small>
          </div>
          <button type="button" className="pe-btn" onClick={() => setDialog("settings")}><Settings size={16} /> Page settings</button>
          <button type="button" className="pe-btn" disabled={Boolean(busy)} onClick={preview}><Eye size={16} /> Preview</button>
          <button type="button" className="pe-btn" disabled={Boolean(busy) || !ready} onClick={() => save(false)}>{busy === "save" ? "Saving…" : "Save draft"}</button>
          <button type="button" className="pe-btn is-main" disabled={Boolean(busy) || !ready} onClick={() => save(true)}>{busy === "publish" ? "Publishing…" : "Publish"}</button>
        </div>
        <div className="pe-bar pe-tools" role="toolbar" aria-label="Text tools">
          <Tool label="Undo (Ctrl+Z)" onRun={() => travel(undo.current, redo.current)}><Undo2 size={17} /></Tool>
          <Tool label="Redo (Ctrl+Y)" onRun={() => travel(redo.current, undo.current)}><Redo2 size={17} /></Tool>
          <select className="pe-select" aria-label="Text type" value={/^(h[1-4]|p)$/.test(tag) ? tag : ""} disabled={!host || fields} onChange={(e) => { if (rich) restoreCaret(); setTag(e.target.value); }}>
            <option value="" disabled>Text type</option>
            <option value="p">Paragraph</option>
            <option value="h1">Main title (H1)</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>
          <select className="pe-select" aria-label="Text size" value={style?.fontSize ?? ""} disabled={!host || fields} onChange={(e) => setStyle("fontSize", e.target.value)}>
            <option value="">Normal size</option>
            <option value="0.875rem">Small</option>
            <option value="1.25rem">Large</option>
            <option value="1.75rem">Extra large</option>
            <option value="2.5rem">Huge</option>
          </select>
          <Tool label="Bold (Ctrl+B)" disabled={!host || fields} onRun={() => format("bold")}><Bold size={17} /></Tool>
          <Tool label="Italic (Ctrl+I)" disabled={!host || fields} onRun={() => format("italic")}><Italic size={17} /></Tool>
          <Tool label="Underline (Ctrl+U)" disabled={!host || fields} onRun={() => format("underline")}><Underline size={17} /></Tool>
          <Tool label="Strikethrough" disabled={!host || fields} onRun={() => format("strikeThrough")}><Strikethrough size={17} /></Tool>
          <Tool label="Orange text" disabled={!host || fields} onRun={highlight}><Highlighter size={17} /></Tool>
          <Tool label="Link" disabled={!host || fields} onRun={addLink}><Link2 size={17} /></Tool>
          <Tool label="Align left" disabled={!host || fields} onRun={() => setStyle("textAlign", "")}><AlignLeft size={17} /></Tool>
          <Tool label="Align centre" disabled={!host || fields} onRun={() => setStyle("textAlign", "center")}><AlignCenter size={17} /></Tool>
          <Tool label="Align right" disabled={!host || fields} onRun={() => setStyle("textAlign", "right")}><AlignRight size={17} /></Tool>
          <Tool label="Bulleted list (free text only)" disabled={!rich} onRun={() => format("insertUnorderedList")}><List size={17} /></Tool>
          <Tool label="Numbered list (free text only)" disabled={!rich} onRun={() => format("insertOrderedList")}><ListOrdered size={17} /></Tool>
          <Tool label="Insert table (free text only)" disabled={!rich} onRun={() => insertHere([h("table", {}, h("thead", {}, h("tr", {}, ["Heading", "Heading", "Heading"].map((t) => h("th", {}, t)))), h("tbody", {}, [1, 2].map(() => h("tr", {}, ["Text", "Text", "Text"].map((t) => h("td", {}, t))))))])}><Table size={17} /></Tool>
          <Tool label="Insert photo (free text only)" disabled={!rich} onRun={() => openPhotos("insert")}><ImageIcon size={17} /></Tool>
          <Tool label="Clear formatting" disabled={!host || fields} onRun={() => format("removeFormat")}><RemoveFormatting size={17} /></Tool>
          <button type="button" className="pe-btn is-add" disabled={!ready} onClick={() => setDialog("sections")}><Plus size={16} /> Add section</button>
        </div>
      </header>

      {message && (
        <p className={`pe-msg${message.ok ? "" : " is-bad"}`} role={message.ok ? "status" : "alert"}>
          <span>{message.text}</span>
          <button type="button" className="pe-tool" aria-label="Close message" onClick={() => setMessage(null)}><X size={16} /></button>
        </p>
      )}

      <div className="pe-body">
        <div
          ref={canvas}
          className={`pe-canvas ${doc.cls}`}
          spellCheck
          onClick={(e) => {
            const t = e.target as Element;
            if (t.closest("a,summary,label")) e.preventDefault();
            const el = t.closest<HTMLElement>("svg[data-n]") ?? (t instanceof HTMLElement ? t : (t.closest("svg")?.parentElement ?? null));
            if (el) select(el);
          }}
          onBeforeInput={typing}
          onPaste={paste}
          onDrop={(e) => e.preventDefault()}
        />

        <aside className="pe-side" aria-label="Selected item">
          {notes.length > 0 && (
            <div className="pe-box is-note">
              <strong>Check after the import</strong>
              <ul>{notes.map((n) => <li key={n}>{n}</li>)}</ul>
              <button type="button" className="pe-btn" onClick={() => setNotes([])}>Done</button>
            </div>
          )}
          {!ready && <p>Opening the page…</p>}
          {ready && !target && (
            <div className="pe-box">
              <strong>Click anything on the page</strong>
              <p>Type straight into the text. Click a photo to replace it. Click a card or section to copy, move or delete it.</p>
            </div>
          )}
          {target && (
            <>
              <div className="pe-crumbs">
                {targets.map((t, i) => (
                  <button key={i} type="button" className={i === active ? "is-on" : ""} onClick={() => choose(i)}>{t.label}</button>
                ))}
              </div>
              <div className="pe-box">
                <strong>{targets[active].label}</strong>
                <div className="pe-acts">
                  <button type="button" className="pe-btn" onClick={() => act("up")}><ArrowUp size={15} /> Up</button>
                  <button type="button" className="pe-btn" onClick={() => act("down")}><ArrowDown size={15} /> Down</button>
                  <button type="button" className="pe-btn" onClick={() => act("copy")}><Copy size={15} /> Copy</button>
                  <button type="button" className="pe-btn is-del" onClick={() => act("delete")}><Trash2 size={15} /> Delete</button>
                </div>
              </div>

              {image && (
                <div className="pe-box">
                  <strong>Photo</strong>
                  <button type="button" className="pe-btn" onClick={() => openPhotos("replace")}><ImageIcon size={15} /> Replace photo</button>
                  <label className="pe-field">
                    Description for Google and screen readers
                    <input
                      key={image.src}
                      defaultValue={image.alt}
                      maxLength={300}
                      onFocus={snapshot}
                      onChange={(e) => setImage(image, { alt: e.target.value })}
                    />
                  </label>
                  {image.closest(".rt-img") && (
                    <label className="pe-field">
                      Size and position
                      <select
                        value={plainClass(image.closest(".rt-img")!).replace("rt-img", "").trim()}
                        onChange={(e) => {
                          snapshot();
                          image.closest(".rt-img")!.className = `rt-img ${e.target.value}`.trim();
                          redraw((n) => n + 1);
                        }}
                      >
                        <option value="">Full width</option>
                        <option value="is-half">Half width</option>
                        <option value="is-left">Left, text beside it</option>
                        <option value="is-right">Right, text beside it</option>
                      </select>
                    </label>
                  )}
                </div>
              )}

              {link && (
                <div className="pe-box">
                  <label className="pe-field">
                    Link opens
                    <input
                      key={targets.length + (link.textContent ?? "")}
                      list="pe-links"
                      defaultValue={link.getAttribute("href") ?? ""}
                      onFocus={snapshot}
                      onBlur={(e) => {
                        const href = safeHref(e.target.value);
                        if (href) link.setAttribute("href", href);
                        else setMessage({ ok: false, text: "The link was not changed. Start it with /, #, https://, mailto: or tel:." });
                      }}
                    />
                  </label>
                  <datalist id="pe-links">{links.map((l) => <option key={l} value={l} />)}</datalist>
                </div>
              )}

              {iconEl && (
                <div className="pe-box">
                  <label className="pe-field">
                    Icon
                    <select
                      value={JSON.parse(iconEl.dataset.n!).p.name}
                      onChange={async (e) => {
                        const n = JSON.parse(iconEl.dataset.n!) as { t: string; p: Props };
                        const html = await toHtml([{ t: n.t, p: { ...n.p, name: e.target.value } }]);
                        snapshot();
                        const holder = document.createElement("div");
                        holder.innerHTML = html;
                        const next = holder.firstElementChild as HTMLElement;
                        iconEl.replaceWith(next);
                        select(next);
                      }}
                    >
                      {ICON_NAMES.map((n) => <option key={n}>{n}</option>)}
                    </select>
                  </label>
                </div>
              )}

              {inTable && (
                <div className="pe-box">
                  <strong>Table column</strong>
                  <div className="pe-acts">
                    <button type="button" className="pe-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => column(true)}><Plus size={15} /> Add</button>
                    <button type="button" className="pe-btn is-del" onMouseDown={(e) => e.preventDefault()} onClick={() => column(false)}><Trash2 size={15} /> Delete</button>
                  </div>
                </div>
              )}

              {section?.matches(".sv2-sec:not(.is-dark)") && active === 0 && (
                <div className="pe-box">
                  <label className="pe-field">
                    Background
                    <select
                      value={section.classList.contains("is-white") ? "white" : "cream"}
                      onChange={(e) => {
                        snapshot();
                        section.classList.toggle("is-white", e.target.value === "white");
                        redraw((n) => n + 1);
                      }}
                    >
                      <option value="cream">Cream</option>
                      <option value="white">White</option>
                    </select>
                  </label>
                </div>
              )}

              {quoteForm && (
                <div className="pe-box">
                  <label className="pe-field">
                    Service chosen in the form at first
                    <select
                      value={JSON.parse(quoteForm.dataset.n!).p.defaultService ?? SERVICE_OPTIONS[0]}
                      onChange={(e) => {
                        snapshot();
                        const n = JSON.parse(quoteForm.dataset.n!);
                        n.p.defaultService = e.target.value;
                        quoteForm.dataset.n = JSON.stringify(n);
                        redraw((x) => x + 1);
                      }}
                    >
                      {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </label>
                </div>
              )}
            </>
          )}
        </aside>
      </div>

      {dialog && (
        <div className="pe-overlay" onClick={(e) => { if (e.target === e.currentTarget) setDialog(null); }}>
          <div className="pe-dialog" role="dialog" aria-modal="true" aria-label={dialog === "sections" ? "Add section" : dialog === "settings" ? "Page settings" : "Choose a photo"} onKeyDown={(e) => { if (e.key === "Escape") setDialog(null); }}>
            <div className="pe-dialog-head">
              <strong>{dialog === "sections" ? "Add section" : dialog === "settings" ? "Page settings" : "Choose a photo"}</strong>
              <button type="button" className="pe-tool" aria-label="Close" autoFocus onClick={() => setDialog(null)}><X size={18} /></button>
            </div>
            {dialog === "sections" && (
              <>
                <p>{section ? "It goes below the selected section." : "It goes at the end of the page. Click a section first to place it somewhere else."}</p>
                <div className="pe-grid">
                  {TEMPLATES.map((t) => (
                    <button key={t.name} type="button" className="pe-choice" onClick={() => addSection(t.make)}>
                      <strong>{t.name}</strong>
                      <small>{t.hint}</small>
                    </button>
                  ))}
                </div>
              </>
            )}
            {dialog === "settings" && (
              <>
                <label className="pe-field">
                  Google title ({seo.title.length} of about 60 characters)
                  <input value={seo.title} maxLength={200} onChange={(e) => { setSeo({ ...seo, title: e.target.value }); setDirty(true); }} />
                </label>
                <label className="pe-field">
                  Google description ({seo.description.length} of about 160 characters)
                  <textarea rows={4} value={seo.description} maxLength={400} onChange={(e) => { setSeo({ ...seo, description: e.target.value }); setDirty(true); }} />
                </label>
                <button type="button" className="pe-btn is-main" onClick={() => setDialog(null)}>Done</button>
              </>
            )}
            {dialog === "photos" && (
              <>
                <label className="pe-field">
                  Upload from your computer
                  <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy === "photo"} onChange={(e) => upload(e.target.files?.[0])} />
                </label>
                {busy === "photo" && <p>Uploading…</p>}
                {library.length > 0 && <p>Or use one you uploaded before:</p>}
                <div className="pe-grid is-photos">
                  {library.map((m) => (
                    <button key={m.src} type="button" className="pe-choice" title={m.name} onClick={() => placePhoto(m)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- staff-only thumbnails */}
                      <img src={m.src} alt={m.name} loading="lazy" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
