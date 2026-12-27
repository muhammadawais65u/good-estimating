/** Lead types and statuses, safe to import from client components. */
export const LEAD_STATUSES = [
  "new",
  "contacted",
  "quoted",
  "won",
  "lost",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Lead = {
  id: number;
  created_at: Date;
  updated_at: Date;
  source: "hero" | "quote";
  status: LeadStatus;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  location: string | null;
  project_type: string | null;
  services: string[];
  trades: string[];
  deadline: Date | null;
  plans_link: string | null;
  file_names: string[];
  notes: string | null;
  admin_notes: string | null;
  email_status: "pending" | "sent" | "failed" | "skipped";
};
