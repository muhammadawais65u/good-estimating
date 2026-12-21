"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { db, LEAD_STATUSES, type LeadStatus } from "@/lib/db";

export type LeadUpdateState = { ok?: boolean; error?: string } | undefined;

export async function updateLead(
  _prev: LeadUpdateState,
  formData: FormData,
): Promise<LeadUpdateState> {
  await requirePermission("leads.edit");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "") as LeadStatus;
  const notes = String(formData.get("admin_notes") ?? "").trim().slice(0, 5000);
  if (!Number.isInteger(id) || !LEAD_STATUSES.includes(status)) {
    return { error: "Invalid lead or status." };
  }
  try {
    await db()`
      update leads
      set status = ${status}, admin_notes = ${notes || null}, updated_at = now()
      where id = ${id}
    `;
  } catch (error) {
    console.error("Lead update failed:", error instanceof Error ? error.message : error);
    return { error: "Could not save. Please try again." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function deleteLead(formData: FormData) {
  await requirePermission("leads.delete");
  const id = Number(formData.get("id"));
  if (Number.isInteger(id)) {
    await db()`delete from leads where id = ${id}`;
  }
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/leads/");
}
