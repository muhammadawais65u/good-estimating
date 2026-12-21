// Creates the tables and (optionally) the first dashboard admin.
//
//   npm run db:setup
//   npm run db:setup -- --admin you@company.com "Strong password" "Your Name"
//
// Reads DATABASE_URL from .env.local. Running it again is safe; giving an
// existing admin email again resets that admin's password.
import { readFile } from "node:fs/promises";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import postgres from "postgres";

const scryptAsync = promisify(scrypt);

// Must match src/lib/password.ts
async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scryptAsync(password.normalize("NFKC"), salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$16384$8$1$${salt}$${key.toString("hex")}`;
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });

try {
  const schema = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8");
  await sql.unsafe(schema);
  console.log("✓ Tables are ready.");

  const i = process.argv.indexOf("--admin");
  if (i !== -1) {
    const [email, password, name = "Admin"] = process.argv.slice(i + 1);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Give a valid admin email after --admin.");
    }
    if (!password || password.length < 10) {
      throw new Error("The admin password must be at least 10 characters.");
    }
    const hash = await hashPassword(password);
    await sql`
      insert into admin_users (email, name, password_hash, role, active)
      values (${email.toLowerCase()}, ${name}, ${hash}, 'admin', true)
      on conflict (email) do update
        set password_hash = excluded.password_hash, name = excluded.name,
            role = 'admin', active = true
    `;
    console.log(`✓ Admin ready: ${email.toLowerCase()}`);
  }
} catch (error) {
  console.error("✗", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
