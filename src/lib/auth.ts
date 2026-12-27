import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { can, type Permission, type Role } from "./permissions";
import { decrypt, encrypt, SESSION_COOKIE, SESSION_DAYS } from "./session";

export async function createSession(uid: number, email: string) {
  const token = await encrypt({ uid, email });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export type AdminUser = { id: number; email: string; name: string; role: Role };

/**
 * The real access check (the proxy only does an optimistic redirect).
 * Every dashboard page and admin action calls this. Cached per request.
 * A deleted or deactivated account is sent to /logout/, which clears the
 * cookie (pages can't change cookies while rendering).
 */
export const requireUser = cache(async (): Promise<AdminUser> => {
  const session = await decrypt((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect("/login/");
  const [user] = await db()<(AdminUser & { active: boolean })[]>`
    select id, email, name, role, active from admin_users where id = ${session.uid}
  `;
  if (!user || !user.active) redirect("/logout/");
  return { id: user.id, email: user.email, name: user.name, role: user.role };
});

/** requireUser() plus a permission check. Unauthorised users go to the overview. */
export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect("/dashboard/?denied=1");
  return user;
}
