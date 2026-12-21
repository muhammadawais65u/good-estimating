import "server-only";
import postgres from "postgres";

type Sql = ReturnType<typeof postgres>;

// One small pool per server instance. Kept on globalThis so dev hot reloads
// don't open a new pool each time. `prepare: false` works with Neon's pooler.
const g = globalThis as unknown as { __geSql?: Sql };

export function db(): Sql {
  if (g.__geSql) return g.__geSql;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set.");
  }
  g.__geSql = postgres(url, {
    max: 3,
    idle_timeout: 20,
    prepare: false,
    onnotice: () => {},
  });
  return g.__geSql;
}

export { LEAD_STATUSES, type Lead, type LeadStatus } from "./db-types";
