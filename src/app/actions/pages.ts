"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { db } from "@/lib/db";
import { sanitizeDoc, type PageDoc, type PageNode } from "@/lib/pages/doc";
import { builtinDoc, findBuiltin } from "@/lib/pages/registry";
import { getPage } from "@/lib/pages/store";

const LIST = "/dashboard/pages/";
const MAX_BYTES = 900_000;

export type SaveResult = { ok: true; rev: number } | { ok: false; error: string };
export type CreateState = { error: string } | undefined;

const json = (doc: PageDoc) => db().json(doc as unknown as Parameters<ReturnType<typeof db>["json"]>[0]);

function refresh(path: string) {
  revalidatePath(path);
  // With trailingSlash on, only the "layout" form matches the sitemap's cache tag.
  revalidatePath("/sitemap.xml", "layout");
  revalidatePath("/dashboard", "layout");
}

/** Saves the draft; with `publish` the same content also goes live. */
export async function savePage(input: {
  path: string;
  rev: number;
  doc: string;
  publish: boolean;
}): Promise<SaveResult> {
  const user = await requirePermission("pages.edit");
  const path = String(input.path);
  const rev = Number(input.rev);
  if (typeof input.doc !== "string" || input.doc.length > MAX_BYTES) {
    return { ok: false, error: "This page is too large to save." };
  }
  let doc: PageDoc;
  try {
    doc = sanitizeDoc(JSON.parse(input.doc));
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Invalid content." };
  }
  if (input.publish && (!doc.seo.title || !doc.seo.description)) {
    return { ok: false, error: "Add the Google title and description (Page settings) before publishing." };
  }

  const sql = db();
  const live = input.publish
    ? sql`, published = ${json(doc)}, published_at = now()`
    : sql``;
  try {
    const builtin = findBuiltin(path);
    if (builtin && rev === 0) {
      // First save of a built-in page creates its row.
      await sql`
        insert into site_pages (path, kind, name, draft, rev)
        values (${path}, 'builtin', ${builtin.name}, ${json(doc)}, 0)
        on conflict (path) do nothing
      `;
    }
    const [row] = await sql<{ rev: number }[]>`
      update site_pages
      set draft = ${json(doc)}, rev = rev + 1, updated_at = now(), updated_by = ${user.name} ${live}
      where path = ${path} and rev = ${rev}
      returning rev
    `;
    if (!row) {
      return {
        ok: false,
        error: "Someone else saved this page after you opened it. Reload the editor to get their version.",
      };
    }
    if (input.publish) refresh(path);
    return { ok: true, rev: row.rev };
  } catch (error) {
    console.error("Page save failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "Could not save. Please try again." };
  }
}

/** Fits a copied page to its new name and address. */
function rename(doc: PageDoc, name: string, path: string, parent: { label: string; path: string }) {
  let titled = false;
  const walk = (n: PageNode): PageNode => {
    if (typeof n === "string") return n;
    if (n.t === "Breadcrumbs") return { t: n.t, p: { label: name, path, parent } };
    if (!titled && (n.t === "h1" || n.p?.as === "h1")) {
      titled = true;
      return { ...n, c: [name] };
    }
    return n.c ? { ...n, c: n.c.map(walk) } : n;
  };
  return sanitizeDoc({
    ...doc,
    nodes: doc.nodes.map(walk),
    seo: { title: `${name} | Good Estimating`, description: "" },
  });
}

export async function createPage(_prev: CreateState, formData: FormData): Promise<CreateState> {
  const user = await requirePermission("pages.edit");
  const name = String(formData.get("name") ?? "").trim().slice(0, 100);
  const kind = formData.get("kind") === "trade" ? "trade" : "service";
  const slug = (String(formData.get("slug") ?? "").trim() || name)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (!name) return { error: "Enter the page name." };
  if (!slug) return { error: "Enter a page address using letters or numbers." };

  const parent =
    kind === "trade"
      ? { label: "Trades", path: "/trades/" }
      : { label: "Services", path: "/services/" };
  // Trade pages also live under /services/, like the concrete page.
  const path = `/services/${slug}/`;
  if (findBuiltin(path)) return { error: "A page with this address already exists." };

  const from = String(formData.get("from") ?? "");
  try {
    const builtin = findBuiltin(from);
    const source = (await getPage(from))?.draft ?? (builtin && builtinDoc(builtin));
    if (!source) return { error: "Choose a page to copy the design from." };
    const rows = await db()`
      insert into site_pages (path, kind, name, draft, updated_by)
      values (${path}, ${kind}, ${name}, ${json(rename(source, name, path, parent))}, ${user.name})
      on conflict (path) do nothing returning id
    `;
    if (!rows.length) return { error: "A page with this address already exists." };
  } catch (error) {
    console.error("Page create failed:", error instanceof Error ? error.message : error);
    return { error: "Could not create the page. Please try again." };
  }
  revalidatePath("/dashboard", "layout");
  redirect(`/page-editor/?path=${encodeURIComponent(path)}`);
}

export type ImportResult = { ok: true; path: string } | { ok: false; error: string };

/** Saves a page built from a Word file as a new draft. */
export async function createFromWord(input: {
  name: string;
  kind: "service" | "trade";
  path: string;
  doc: string;
}): Promise<ImportResult> {
  const user = await requirePermission("pages.edit");
  const path = String(input.path);
  const name = String(input.name).trim().slice(0, 100);
  const kind = input.kind === "trade" ? "trade" : "service";
  const exists = {
    ok: false as const,
    error: `${path} already exists. Edit that page, or delete it first and import again.`,
  };
  if (findBuiltin(path)) return exists;
  if (!name || !/^\/services\/[a-z0-9-]{1,80}\/$/.test(path)) {
    return { ok: false, error: "The page address in the Word file must look like /services/page-name/." };
  }
  if (typeof input.doc !== "string" || input.doc.length > MAX_BYTES) {
    return { ok: false, error: "The document is too large." };
  }
  let doc: PageDoc;
  try {
    doc = sanitizeDoc(JSON.parse(input.doc));
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Invalid content." };
  }
  try {
    const rows = await db()`
      insert into site_pages (path, kind, name, draft, updated_by)
      values (${path}, ${kind}, ${name}, ${json(doc)}, ${user.name})
      on conflict (path) do nothing returning id
    `;
    if (!rows.length) return exists;
  } catch (error) {
    console.error("Word import failed:", error instanceof Error ? error.message : error);
    return { ok: false, error: "Could not save the draft. Please try again." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, path };
}

/** Takes a dashboard-made page off the website; the draft is kept. */
export async function unpublishPage(formData: FormData) {
  await requirePermission("pages.edit");
  const path = String(formData.get("path") ?? "");
  await db()`
    update site_pages set published = null, published_at = null
    where path = ${path} and kind <> 'builtin'
  `;
  refresh(path);
  redirect(`${LIST}?notice=unpublished`);
}

/** Deletes a dashboard-made page, or returns a built-in page to its original design. */
export async function removePage(formData: FormData) {
  await requirePermission("pages.edit");
  const path = String(formData.get("path") ?? "");
  await db()`delete from site_pages where path = ${path}`;
  refresh(path);
  redirect(`${LIST}?notice=${findBuiltin(path) ? "reset" : "deleted"}`);
}
