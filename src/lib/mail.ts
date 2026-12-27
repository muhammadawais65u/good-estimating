import "server-only";
import { business } from "@/content/business";
import type { LeadInput } from "./quote";

/**
 * Sends the new-lead alert through Resend's HTTP API (no SDK needed).
 * Returns "skipped" when RESEND_API_KEY is not configured, so the lead is
 * still saved in the dashboard during local development.
 */
export async function sendLeadEmail(
  lead: LeadInput,
  id: number,
): Promise<"sent" | "failed" | "skipped"> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "skipped";

  const to = process.env.MAIL_TO || business.email;
  const from = process.env.MAIL_FROM || `Good Estimating <quotes@goodestimatings.com>`;
  const siteUrl = process.env.SITE_URL || business.url;

  const rows: [string, string | null][] = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Company", lead.company],
    ["Phone", lead.phone],
    ["Project location", lead.location],
    ["Project type", lead.projectType],
    ["Services", lead.services.join(", ") || null],
    ["Trades", lead.trades.join(", ") || null],
    ["Bid deadline", lead.deadline],
    ["Plans link", lead.plansLink],
    ["Drawings mentioned", lead.fileNames.join(", ") || null],
    ["Notes", lead.notes],
  ];
  const filled = rows.filter(([, v]) => v);

  const text =
    `New quote request #${id} (${lead.source === "hero" ? "homepage hero form" : "quote page form"})\n\n` +
    filled.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nOpen in dashboard: ${siteUrl}/dashboard/leads/${id}/`;

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f5f4ef;padding:24px">
    <div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #d9d9d3;border-radius:4px;overflow:hidden">
      <div style="background:#0f1113;padding:20px 24px;border-bottom:3px solid #ff641e">
        <p style="margin:0;color:#ff9d5c;font:12px monospace;letter-spacing:.12em;text-transform:uppercase">New quote request #${id}</p>
        <h1 style="margin:6px 0 0;color:#fff;font-size:20px">${esc(lead.name)}</h1>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#191919">
        ${filled
          .map(
            ([k, v]) =>
              `<tr><td style="padding:10px 24px;border-bottom:1px solid #efede6;color:#666;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:10px 24px;border-bottom:1px solid #efede6;white-space:pre-wrap">${esc(v!)}</td></tr>`,
          )
          .join("")}
      </table>
      <div style="padding:20px 24px">
        <a href="${esc(siteUrl)}/dashboard/leads/${id}/" style="display:inline-block;background:#ff641e;color:#171717;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:4px">Open in dashboard</a>
        <p style="margin:14px 0 0;color:#666;font-size:12px">Reply to this email to answer ${esc(lead.name)} directly.</p>
      </div>
    </div>
  </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: lead.email,
        subject: `New quote request #${id} — ${lead.name}`,
        text,
        html,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("Resend error:", res.status, await res.text().catch(() => ""));
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("Resend request failed:", error instanceof Error ? error.message : error);
    return "failed";
  }
}

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
