"use server";

import { db } from "@/lib/db";
import { sendLeadEmail } from "@/lib/mail";
import { parseQuote } from "@/lib/quote";
import { clientIpHash } from "@/lib/request";

export type QuoteState =
  | { ok: true; id: number }
  | { ok: false; error: string }
  | undefined;

const MAX_PER_HOUR = 5; // submissions per IP

export async function submitQuote(
  _prev: QuoteState,
  formData: FormData,
): Promise<QuoteState> {
  // Honeypot: real visitors never see or fill this field. Pretend success.
  if (String(formData.get("website") ?? "").trim()) {
    return { ok: true, id: 0 };
  }

  const parsed = parseQuote(formData);
  if ("error" in parsed) return { ok: false, error: parsed.error };
  const lead = parsed.lead;

  try {
    const sql = db();
    const ip = await clientIpHash();
    const [{ count }] = await sql<{ count: number }[]>`
      select count(*)::int as count from leads
      where ip_hash = ${ip} and created_at > now() - interval '1 hour'
    `;
    if (count >= MAX_PER_HOUR) {
      return {
        ok: false,
        error: "We've received several requests from you already. Please try again later or email us directly.",
      };
    }

    const [{ id }] = await sql<{ id: number }[]>`
      insert into leads (
        source, name, email, company, phone, location, project_type,
        services, trades, deadline, plans_link, file_names, notes, ip_hash
      ) values (
        ${lead.source}, ${lead.name}, ${lead.email}, ${lead.company}, ${lead.phone},
        ${lead.location}, ${lead.projectType}, ${lead.services}::text[], ${lead.trades}::text[],
        ${lead.deadline}::date, ${lead.plansLink}, ${lead.fileNames}::text[], ${lead.notes}, ${ip}
      )
      returning id
    `;

    const emailStatus = await sendLeadEmail(lead, id);
    await sql`update leads set email_status = ${emailStatus} where id = ${id}`;

    return { ok: true, id };
  } catch (error) {
    console.error("Quote submission failed:", error instanceof Error ? error.message : error);
    return {
      ok: false,
      error: "We couldn't send your request right now. Please try again, or email info@goodestimatings.com.",
    };
  }
}
