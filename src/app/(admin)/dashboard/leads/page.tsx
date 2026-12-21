import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Inbox, Search } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { db, LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/db";
import { STATUS_LABEL, StatusPill, fmtDate, sourceLabel, timeAgo } from "../ui";

export const metadata: Metadata = { title: "Quote Requests" };

const PER_PAGE = 20;

type Props = {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
};

export default async function LeadsPage({ searchParams }: Props) {
  await requirePermission("leads.view");
  const sp = await searchParams;
  const status = LEAD_STATUSES.includes(sp.status as LeadStatus)
    ? (sp.status as LeadStatus)
    : null;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const sql = db();

  const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
  const where = sql`
    where true
    ${status ? sql`and status = ${status}` : sql``}
    ${q ? sql`and (name ilike ${like} or email ilike ${like} or coalesce(company, '') ilike ${like} or coalesce(location, '') ilike ${like})` : sql``}
  `;

  const [rows, [{ total }], tabCounts] = await Promise.all([
    sql<Lead[]>`
      select * from leads ${where}
      order by created_at desc
      limit ${PER_PAGE} offset ${(page - 1) * PER_PAGE}
    `,
    sql<{ total: number }[]>`select count(*)::int as total from leads ${where}`,
    sql<{ status: LeadStatus; count: number }[]>`
      select status, count(*)::int as count from leads group by status
    `,
  ]);

  const counts = Object.fromEntries(tabCounts.map((r) => [r.status, r.count]));
  const all = tabCounts.reduce((n, r) => n + r.count, 0);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (p: { status?: string | null; page?: number }) => {
    const u = new URLSearchParams();
    const s = p.status === undefined ? status : p.status;
    if (s) u.set("status", s);
    if (q) u.set("q", q);
    if (p.page && p.page > 1) u.set("page", String(p.page));
    const qs = u.toString();
    return `/dashboard/leads/${qs ? "?" + qs : ""}`;
  };

  return (
    <>
      <header className="adm-hero adm-hero-compact">
        <div className="adm-grid-bg" />
        <div className="adm-hero-inner">
          <p className="adm-eyebrow adm-in" style={{ "--i": 0 } as React.CSSProperties}>
            {"// Quote requests"}
          </p>
          <h1 className="adm-in" style={{ "--i": 1 } as React.CSSProperties}>
            All <em>enquiries.</em>
          </h1>
        </div>
      </header>

      <div className="adm-content">
        <div className="adm-toolbar adm-in" style={{ "--i": 2 } as React.CSSProperties}>
          <nav className="adm-tabs" aria-label="Filter by status">
            <Link href={href({ status: null })} className={!status ? "is-active" : ""}>
              All <span>{all}</span>
            </Link>
            {LEAD_STATUSES.map((s) => (
              <Link key={s} href={href({ status: s })} className={status === s ? "is-active" : ""}>
                {STATUS_LABEL[s]} <span>{counts[s] ?? 0}</span>
              </Link>
            ))}
          </nav>
          <form className="adm-search" role="search" action="/dashboard/leads/">
            {status && <input type="hidden" name="status" value={status} />}
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search name, email, company, location"
              aria-label="Search quote requests"
            />
          </form>
        </div>

        <section className="adm-card adm-table-card adm-in" style={{ "--i": 3 } as React.CSSProperties}>
          {rows.length === 0 ? (
            <div className="adm-empty">
              <Inbox size={28} aria-hidden="true" />
              <p>{q || status ? "No requests match this filter." : "No quote requests yet."}</p>
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Client</th>
                    <th>Project</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((l, i) => (
                    <tr key={l.id} className="adm-row" style={{ "--i": i } as React.CSSProperties}>
                      <td className="adm-mono">{l.id}</td>
                      <td>
                        <Link href={`/dashboard/leads/${l.id}/`} className="adm-row-link">
                          <strong>{l.name}</strong>
                          <small>{l.company ? `${l.company} · ` : ""}{l.email}</small>
                        </Link>
                      </td>
                      <td>
                        {l.project_type || l.trades.join(", ") || "—"}
                        {l.location && <small className="adm-block">{l.location}</small>}
                      </td>
                      <td><span className="adm-tag">{sourceLabel(l.source)}</span></td>
                      <td><StatusPill status={l.status} /></td>
                      <td>
                        <span title={fmtDate(l.created_at, true)}>{timeAgo(l.created_at)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {pages > 1 && (
          <nav className="adm-pager" aria-label="Pages">
            {page > 1 ? (
              <Link href={href({ page: page - 1 })} className="adm-btn adm-btn-ghost">
                <ChevronLeft size={16} aria-hidden="true" /> Previous
              </Link>
            ) : <span />}
            <span className="adm-mono">Page {page} of {pages}</span>
            {page < pages ? (
              <Link href={href({ page: page + 1 })} className="adm-btn adm-btn-ghost">
                Next <ChevronRight size={16} aria-hidden="true" />
              </Link>
            ) : <span />}
          </nav>
        )}
      </div>
    </>
  );
}
