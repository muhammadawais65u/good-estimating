import type { LeadStatus } from "@/lib/db-types";

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  won: "Won",
  lost: "Lost",
};

export function StatusPill({ status }: { status: LeadStatus }) {
  return (
    <span className={`adm-pill adm-pill-${status}`}>
      <span className="adm-pill-dot" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

const TZ = "America/Chicago"; // business is in Missouri

export function fmtDate(d: Date, withTime = false) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: TZ,
  }).format(d);
}

export function timeAgo(d: Date) {
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return fmtDate(d);
}

export function sourceLabel(source: "hero" | "quote") {
  return source === "hero" ? "Homepage form" : "Quote page";
}
