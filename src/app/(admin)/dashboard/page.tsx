import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Inbox, Sparkles, Trophy } from "lucide-react";
import { Counter } from "@/components/animation";
import { requireUser } from "@/lib/auth";
import { db, LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/db";
import { STATUS_LABEL, StatusPill, sourceLabel, timeAgo } from "./ui";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardHome({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const user = await requireUser();
  const denied = (await searchParams).denied === "1";
  const sql = db();

  const [[totals], byStatus, daily, recent] = await Promise.all([
    sql<{ total: number; week: number; today: number }[]>`
      select
        count(*)::int as total,
        count(*) filter (where created_at > now() - interval '7 days')::int as week,
        count(*) filter (where created_at > date_trunc('day', now()))::int as today
      from leads
    `,
    sql<{ status: LeadStatus; count: number }[]>`
      select status, count(*)::int as count from leads group by status
    `,
    sql<{ day: string; count: number }[]>`
      select to_char(d, 'YYYY-MM-DD') as day, count(l.id)::int as count
      from generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') d
      left join leads l on date_trunc('day', l.created_at) = d
      group by d order by d
    `,
    sql<Pick<Lead, "id" | "name" | "email" | "status" | "source" | "created_at" | "project_type" | "trades">[]>`
      select id, name, email, status, source, created_at, project_type, trades
      from leads order by created_at desc limit 6
    `,
  ]);

  const counts = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  byStatus.forEach((r) => (counts[r.status] = r.count));
  const maxDay = Math.max(1, ...daily.map((d) => d.count));
  const firstName = user.name.split(" ")[0];

  const stats = [
    { label: "Total requests", value: totals.total, icon: Inbox, note: "All time" },
    { label: "New / unread", value: counts.new, icon: Sparkles, note: "Waiting for reply", accent: true },
    { label: "This week", value: totals.week, icon: CalendarDays, note: `${totals.today} today` },
    { label: "Won", value: counts.won, icon: Trophy, note: `${counts.quoted} quoted` },
  ];

  return (
    <>
      <header className="adm-hero">
        <div className="adm-grid-bg" />
        <div className="adm-glow adm-glow-sm" />
        <div className="adm-hero-inner">
          <p className="adm-eyebrow adm-in" style={{ "--i": 0 } as React.CSSProperties}>
            {"// Overview"}
          </p>
          <h1 className="adm-in" style={{ "--i": 1 } as React.CSSProperties}>
            Welcome back, <em>{firstName}.</em>
          </h1>
          <p className="adm-in" style={{ "--i": 2 } as React.CSSProperties}>
            {counts.new > 0
              ? `You have ${counts.new} new quote request${counts.new === 1 ? "" : "s"} waiting.`
              : "You're all caught up — no new requests waiting."}
          </p>
        </div>
      </header>

      <div className="adm-content">
        {denied && (
          <p className="adm-alert adm-alert-warn" role="alert">
            Your role doesn&apos;t have access to that page. Ask an admin if you need it.
          </p>
        )}
        <section className="adm-stats" aria-label="Key numbers">
          {stats.map(({ label, value, icon: Icon, note, accent }, i) => (
            <article
              key={label}
              className={`adm-card adm-stat adm-in${accent ? " is-accent" : ""}`}
              style={{ "--i": i + 2 } as React.CSSProperties}
            >
              <div className="adm-stat-top">
                <span className="adm-label">{label}</span>
                <span className="adm-stat-icon"><Icon size={18} aria-hidden="true" /></span>
              </div>
              <Counter end={value} scroll={false} className="adm-stat-value" />
              <span className="adm-stat-note">{note}</span>
            </article>
          ))}
        </section>

        <div className="adm-two">
          <section className="adm-card adm-in" style={{ "--i": 6 } as React.CSSProperties}>
            <div className="adm-card-head">
              <h2>Requests · last 14 days</h2>
            </div>
            <div className="adm-bars" role="img" aria-label="Quote requests per day for the last 14 days">
              {daily.map((d, i) => (
                <div key={d.day} className="adm-bar-col" title={`${d.day}: ${d.count}`}>
                  <span className="adm-bar-num">{d.count || ""}</span>
                  <span
                    className="adm-bar"
                    style={{ "--h": `${(d.count / maxDay) * 100}%`, "--i": i } as React.CSSProperties}
                  />
                  <span className="adm-bar-day">{d.day.slice(8)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="adm-card adm-in" style={{ "--i": 7 } as React.CSSProperties}>
            <div className="adm-card-head">
              <h2>Pipeline</h2>
            </div>
            <ul className="adm-pipeline">
              {LEAD_STATUSES.map((s, i) => (
                <li key={s}>
                  <Link href={`/dashboard/leads/?status=${s}`}>
                    <span className="adm-pipe-label">
                      <StatusPill status={s} />
                    </span>
                    <span className="adm-pipe-track">
                      <span
                        className={`adm-pipe-fill adm-fill-${s}`}
                        style={{
                          "--w": `${totals.total ? (counts[s] / totals.total) * 100 : 0}%`,
                          "--i": i,
                        } as React.CSSProperties}
                      />
                    </span>
                    <strong className="adm-pipe-num">{counts[s]}</strong>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="adm-muted adm-small">
              {STATUS_LABEL.won} rate:{" "}
              {counts.won + counts.lost
                ? Math.round((counts.won / (counts.won + counts.lost)) * 100) + "%"
                : "—"}{" "}
              of closed requests
            </p>
          </section>
        </div>

        <section className="adm-card adm-in" style={{ "--i": 8 } as React.CSSProperties}>
          <div className="adm-card-head">
            <h2>Latest requests</h2>
            <Link href="/dashboard/leads/" className="adm-link">
              View all <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="adm-empty">
              <Inbox size={28} aria-hidden="true" />
              <p>No quote requests yet. New submissions from the website will appear here.</p>
            </div>
          ) : (
            <ul className="adm-recent">
              {recent.map((l) => (
                <li key={l.id}>
                  <Link href={`/dashboard/leads/${l.id}/`}>
                    <span className="adm-avatar adm-avatar-light" aria-hidden="true">
                      {l.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="adm-recent-main">
                      <strong>{l.name}</strong>
                      <small>
                        {l.project_type || l.trades.join(", ") || l.email} · {sourceLabel(l.source)}
                      </small>
                    </span>
                    <StatusPill status={l.status} />
                    <span className="adm-recent-time">{timeAgo(l.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
