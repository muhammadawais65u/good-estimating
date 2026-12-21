import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { db, type Lead } from "@/lib/db";
import { StatusPill, fmtDate, sourceLabel } from "../../ui";
import { LeadEditor } from "./lead-editor";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Request #${(await params).id}` };
}

const EMAIL_STATUS: Record<Lead["email_status"], string> = {
  sent: "Email alert sent",
  failed: "Email alert failed",
  skipped: "Email not configured",
  pending: "Email pending",
};

export default async function LeadPage({ params }: Props) {
  const user = await requirePermission("leads.view");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const [lead] = await db()<Lead[]>`select * from leads where id = ${id}`;
  if (!lead) notFound();

  const details: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={`mailto:${lead.email}`}>{lead.email}</a>],
    ["Phone", lead.phone ? <a key="p" href={`tel:${lead.phone}`}>{lead.phone}</a> : null],
    ["Company", lead.company],
    ["Project location", lead.location],
    ["Project type", lead.project_type],
    ["Services", lead.services.join(", ") || null],
    ["Trades", lead.trades.join(", ") || null],
    ["Bid deadline", lead.deadline ? fmtDate(lead.deadline) : null],
    [
      "Plans link",
      lead.plans_link ? (
        <a key="l" href={lead.plans_link} target="_blank" rel="noopener noreferrer nofollow">
          {lead.plans_link}
        </a>
      ) : null,
    ],
    ["Drawings mentioned", lead.file_names.join(", ") || null],
  ];

  return (
    <>
      <header className="adm-hero adm-hero-compact">
        <div className="adm-grid-bg" />
        <div className="adm-hero-inner">
          <Link href="/dashboard/leads/" className="adm-back adm-in" style={{ "--i": 0 } as React.CSSProperties}>
            <ArrowLeft size={15} aria-hidden="true" /> All requests
          </Link>
          <p className="adm-eyebrow adm-in" style={{ "--i": 1 } as React.CSSProperties}>
            {`// Request #${lead.id} · ${sourceLabel(lead.source)}`}
          </p>
          <h1 className="adm-in" style={{ "--i": 2 } as React.CSSProperties}>{lead.name}</h1>
          <div className="adm-hero-meta adm-in" style={{ "--i": 3 } as React.CSSProperties}>
            <StatusPill status={lead.status} />
            <span>Received {fmtDate(lead.created_at, true)}</span>
            <span className={`adm-email-status is-${lead.email_status}`}>{EMAIL_STATUS[lead.email_status]}</span>
          </div>
        </div>
      </header>

      <div className="adm-content adm-detail">
        <section className="adm-card adm-in" style={{ "--i": 3 } as React.CSSProperties}>
          <div className="adm-card-head">
            <h2>Project details</h2>
            <div className="adm-actions">
              <a className="adm-btn adm-btn-sm" href={`mailto:${lead.email}?subject=${encodeURIComponent("Your quote request — Good Estimating")}`}>
                <Mail size={15} aria-hidden="true" /> Reply
              </a>
              {lead.phone && (
                <a className="adm-btn adm-btn-sm adm-btn-ghost" href={`tel:${lead.phone}`}>
                  <Phone size={15} aria-hidden="true" /> Call
                </a>
              )}
            </div>
          </div>
          <dl className="adm-dl">
            {details
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
          {lead.notes && (
            <div className="adm-notes">
              <p className="adm-label">Client notes</p>
              <p>{lead.notes}</p>
            </div>
          )}
        </section>

        <LeadEditor
          id={lead.id}
          status={lead.status}
          adminNotes={lead.admin_notes ?? ""}
          updated={fmtDate(lead.updated_at, true)}
          canEdit={can(user.role, "leads.edit")}
          canDelete={can(user.role, "leads.delete")}
        />
      </div>
    </>
  );
}
