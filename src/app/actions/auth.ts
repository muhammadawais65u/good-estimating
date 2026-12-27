"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/auth";
import { verifyDummy, verifyPassword } from "@/lib/password";
import { clientIpHash } from "@/lib/request";

export type LoginState = { error?: string; email?: string } | undefined;

const MAX_FAILED = 5; // per IP
const WINDOW_MIN = 15;

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);
  if (!email || !password) {
    return { error: "Enter your email and password.", email };
  }

  let ok = false;
  try {
    const sql = db();
    const ip = await clientIpHash();
    const [{ count }] = await sql<{ count: number }[]>`
      select count(*)::int as count from login_attempts
      where ip_hash = ${ip} and created_at > now() - make_interval(mins => ${WINDOW_MIN})
    `;
    if (count >= MAX_FAILED) {
      return {
        error: `Too many failed attempts. Try again in ${WINDOW_MIN} minutes.`,
        email,
      };
    }

    const [user] = await sql<{ id: number; email: string; password_hash: string; active: boolean }[]>`
      select id, email, password_hash, active from admin_users where email = ${email}
    `;
    ok = user
      ? await verifyPassword(password, user.password_hash)
      : await verifyDummy(password);

    if (!ok || !user) {
      await sql`insert into login_attempts (ip_hash) values (${ip})`;
      return { error: "Incorrect email or password.", email };
    }

    if (!user.active) {
      return { error: "This account has been deactivated. Ask an admin to restore access.", email };
    }

    await sql`delete from login_attempts where ip_hash = ${ip}`;
    await sql`update admin_users set last_login_at = now() where id = ${user.id}`;
    await createSession(user.id, user.email);
  } catch (error) {
    console.error("Login failed:", error instanceof Error ? error.message : error);
    return { error: "Sign-in is unavailable right now. Please try again.", email };
  }
  // redirect() throws, so it must run outside the try/catch.
  redirect("/dashboard/");
}

export async function logout() {
  await deleteSession();
  redirect("/login/");
}
