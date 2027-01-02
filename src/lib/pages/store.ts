import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import type { PageDoc } from "./doc";

export type PageKind = "builtin" | "service" | "trade";
export type PageRow = {
  path: string;
  kind: PageKind;
  name: string;
  draft: PageDoc;
  published: PageDoc | null;
  rev: number;
};
export type PageSummary = Omit<PageRow, "draft" | "published"> & {
  live: boolean;
  changed: boolean;
  updated_at: Date;
  updated_by: string | null;
};

const missingTable = (e: unknown) => (e as { code?: string })?.code === "42P01";

/**
 * The live version, or null when there is none (the original design is used).
 * Other database errors are thrown on purpose: Next then keeps serving the
 * last good page instead of caching the original over the published edits.
 */
export const getPublished = cache(async (path: string): Promise<PageDoc | null> => {
  if (!process.env.DATABASE_URL) return null;
  try {
    const [row] = await db()<{ published: PageDoc | null }[]>`
      select published from site_pages where path = ${path}
    `;
    return row?.published ?? null;
  } catch (error) {
    if (missingTable(error)) return null;
    throw error;
  }
});

/** Published pages created in the dashboard (for the sitemap). */
export async function customLivePaths(): Promise<string[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    const rows = await db()<{ path: string }[]>`
      select path from site_pages
      where kind <> 'builtin' and published is not null order by path
    `;
    return rows.map((r) => r.path);
  } catch (error) {
    if (missingTable(error)) return [];
    throw error;
  }
}

export async function getPage(path: string): Promise<PageRow | null> {
  const [row] = await db()<PageRow[]>`
    select path, kind, name, draft, published, rev from site_pages where path = ${path}
  `;
  return row ?? null;
}

/** null = the tables have not been created yet. */
export async function listPages(): Promise<PageSummary[] | null> {
  try {
    return await db()<PageSummary[]>`
      select path, kind, name, rev, updated_at, updated_by,
             published is not null as live,
             published is null or draft <> published as changed
      from site_pages order by name
    `;
  } catch (error) {
    if (missingTable(error)) return null;
    throw error;
  }
}
