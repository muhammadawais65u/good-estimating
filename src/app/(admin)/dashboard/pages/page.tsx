import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil } from "lucide-react";
import { removePage, unpublishPage } from "@/app/actions/pages";
import { requirePermission } from "@/lib/auth";
import { BUILTINS } from "@/lib/pages/registry";
import { listPages, type PageSummary } from "@/lib/pages/store";
import { timeAgo } from "../ui";
import { ConfirmButton, CopyPageForm, WordImportForm } from "./page-forms";

export const metadata: Metadata = { title: "Services & Trades" };

const NOTICES: Record<string, string> = {
  unpublished: "The page is off the website. Its draft is still here.",
  deleted: "Page deleted.",
  reset: "The page is back to its original design.",
};

type Row = {
  path: string;
  name: string;
  group: "service" | "trade";
  builtin: boolean;
  saved?: PageSummary;
};

function Status({ row }: { row: Row }) {
  const { saved, builtin } = row;
  if (!saved) return <span className="adm-muted">Live · original design</span>;
  if (!saved.live) return builtin ? <>Live · original design, draft saved</> : <strong>Draft</strong>;
  return <>{saved.changed ? "Live · unpublished changes" : "Live"}</>;
}

export default async function PagesPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  await requirePermission("pages.edit");
  const notice = NOTICES[(await searchParams).notice ?? ""];
  const saved = await listPages();
  const rows: Row[] = [
    ...BUILTINS.map((b) => ({
      path: b.path,
      name: b.name,
      group: b.group,
      builtin: true,
      saved: saved?.find((s) => s.path === b.path),
    })),
    ...(saved ?? [])
      .filter((s) => s.kind !== "builtin")
      .map((s) => ({
        path: s.path,
        name: s.name,
        group: s.kind as Row["group"],
        builtin: false,
        saved: s,
      })),
  ];
  const livePaths = [
    "/about/",
    ...rows.filter((r) => r.builtin || r.saved?.live).map((r) => r.path),
  ];

  return (
    <>
      <header className="adm-hero adm-hero-compact">
        <div className="adm-grid-bg" />
        <div className="adm-hero-inner">
          <p className="adm-eyebrow">{"// Website pages"}</p>
          <h1>
            Services <em>&amp; trades.</em>
          </h1>
        </div>
      </header>

      <div className="adm-content">
        {notice && (
          <p className="adm-alert adm-alert-ok" role="status">
            {notice}
          </p>
        )}
        {!saved && (
          <p className="adm-alert adm-alert-warn" role="alert">
            The page tables are not in the database yet, so nothing can be saved. Run{" "}
            <code>npm run db:setup</code> once, then reload this page.
          </p>
        )}

        <WordImportForm livePaths={livePaths} disabled={!saved} />

        {(["service", "trade"] as const).map((group) => (
          <section key={group} className="adm-card adm-table-card">
            <div className="adm-card-head" style={{ padding: "var(--space-5) var(--space-5) 0" }}>
              <h2>{group === "service" ? "Services" : "Trades"}</h2>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Page</th>
                    <th>Status</th>
                    <th>Last edit</th>
                    <th style={{ textAlign: "right" }}>Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {rows
                    .filter((r) => r.group === group)
                    .map((r) => (
                      <tr key={r.path}>
                        <td>
                          <strong className="adm-block" style={{ color: "var(--color-heading)" }}>
                            {r.name}
                          </strong>
                          <small>{r.path}</small>
                        </td>
                        <td>
                          <Status row={r} />
                        </td>
                        <td>
                          {r.saved ? (
                            <>
                              {timeAgo(r.saved.updated_at)}
                              {r.saved.updated_by && (
                                <small className="adm-block">{r.saved.updated_by}</small>
                              )}
                            </>
                          ) : (
                            <span className="adm-muted">—</span>
                          )}
                        </td>
                        <td>
                          <div className="adm-page-acts">
                            {/* Plain links: the editor loads the website's own CSS. */}
                            <a className="adm-btn adm-btn-sm" href={`/page-editor/?path=${encodeURIComponent(r.path)}`}>
                              <Pencil size={15} aria-hidden="true" /> Edit
                            </a>
                            {(r.builtin || r.saved?.live) && (
                              <Link className="adm-btn adm-btn-sm adm-btn-ghost" href={r.path} target="_blank">
                                <ExternalLink size={15} aria-hidden="true" /> View
                              </Link>
                            )}
                            {!r.builtin && r.saved?.live && (
                              <form action={unpublishPage}>
                                <input type="hidden" name="path" value={r.path} />
                                <ConfirmButton message={`Take "${r.name}" off the website? The draft is kept.`}>
                                  Unpublish
                                </ConfirmButton>
                              </form>
                            )}
                            {r.saved && (
                              <form action={removePage}>
                                <input type="hidden" name="path" value={r.path} />
                                <ConfirmButton
                                  message={
                                    r.builtin
                                      ? `Return "${r.name}" to its original design? Every edit made here is deleted and can't be recovered.`
                                      : `Delete "${r.name}"? This can't be undone.`
                                  }
                                >
                                  {r.builtin ? "Reset" : "Delete"}
                                </ConfirmButton>
                              </form>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        <CopyPageForm pages={rows.map(({ path, name }) => ({ path, name }))} disabled={!saved} />
      </div>
    </>
  );
}
