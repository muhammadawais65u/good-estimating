/**
 * Server-side validation for both quote forms. Runs again on the server no
 * matter what the browser checked. Returns a clean lead or a message.
 */
export const PROJECT_TYPES = [
  "Residential Construction",
  "Commercial Construction",
  "Industrial Construction",
  "Institutional / Healthcare",
  "Renovation / Tenant Improvement",
  "Civil / Infrastructure",
  "Other",
] as const;

export const SERVICES = [
  "Cost Estimating",
  "Material Takeoffs",
  "Quantity Takeoffs",
  "BOQ Preparation",
] as const;

export const TRADES = [
  "Mechanical",
  "Electrical",
  "Plumbing",
  "Combined MEP",
] as const;

export type LeadInput = {
  source: "hero" | "quote";
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  location: string | null;
  projectType: string | null;
  services: string[];
  trades: string[];
  deadline: string | null;
  plansLink: string | null;
  fileNames: string[];
  notes: string | null;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseQuote(
  data: FormData,
): { lead: LeadInput } | { error: string } {
  const read = (key: string, max = 200) => {
    const v = String(data.get(key) ?? "").trim();
    if (v.length > max) throw new RangeError();
    return v;
  };
  try {
    const source = read("source") === "hero" ? "hero" : "quote";

    if (source === "hero") {
      const name = read("fullName");
      const email = read("workEmail");
      if (!name || !EMAIL_RE.test(email)) {
        return { error: "Please enter your full name and a valid work email." };
      }
      const projectType = read("projectType");
      const fileNames = data
        .getAll("fileNames")
        .map((f) => String(f).trim().slice(0, 200))
        .filter(Boolean)
        .slice(0, 10);
      return {
        lead: {
          source,
          name,
          email,
          company: null,
          phone: null,
          location: null,
          projectType: (PROJECT_TYPES as readonly string[]).includes(projectType)
            ? projectType
            : null,
          services: pick(data.getAll("services"), SERVICES),
          trades: [],
          deadline: null,
          plansLink: null,
          fileNames,
          notes: null,
        },
      };
    }

    const name = read("name");
    const email = read("email");
    const location = read("location");
    const trades = pick(data.getAll("trades"), TRADES);
    if (!name || !location || !EMAIL_RE.test(email) || !trades.length) {
      return {
        error:
          "Enter your name, a valid email, project location and at least one trade.",
      };
    }
    const link = read("plans", 2000);
    if (link) {
      let parsed: URL;
      try {
        parsed = new URL(link);
      } catch {
        return {
          error: "Enter a complete document link starting with https:// or http://.",
        };
      }
      if (!["https:", "http:"].includes(parsed.protocol)) {
        return { error: "Use an https:// or http:// document link." };
      }
    }
    const deadline = read("deadline");
    return {
      lead: {
        source,
        name,
        email,
        company: read("company") || null,
        phone: read("phone") || null,
        location,
        projectType: null,
        services: [],
        trades,
        deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null,
        plansLink: link || null,
        fileNames: [],
        notes: read("notes", 3000) || null,
      },
    };
  } catch {
    return {
      error: "One of the fields is too long. Please shorten it and try again.",
    };
  }
}

function pick(values: FormDataEntryValue[], allowed: readonly string[]) {
  return Array.from(new Set(values.map(String))).filter((v) =>
    allowed.includes(v),
  );
}
