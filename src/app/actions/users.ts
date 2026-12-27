"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { ROLES, type Role } from "@/lib/permissions";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERS_PATH = "/dashboard/users/";

export type CreateUserState = { ok?: boolean; error?: string } | undefined;

function readRole(v: FormDataEntryValue | null): Role | null {
  return ROLES.includes(String(v) as Role) ? (String(v) as Role) : null;
}

function done(notice: string): never {
  revalidatePath("/dashboard", "layout");
  redirect(`${USERS_PATH}?notice=${notice}`);
}

/** Number of active admins other than `exceptId`. */
async function otherActiveAdmins(exceptId: number) {
  const [{ n }] = await db()<{ n: number }[]>`
    select count(*)::int as n from admin_users
    where role = 'admin' and active and id <> ${exceptId}
  `;
  return n;
}

export async function createUser(
  _prev: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  await requirePermission("users.manage");
  const name = String(formData.get("name") ?? "").trim().slice(0, 100);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(formData.get("password") ?? "");
  const role = readRole(formData.get("role"));

  if (!name) return { error: "Enter the person's name." };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (!role) return { error: "Choose a role." };
  if (password.length < 10 || password.length > 200) {
    return { error: "The password must be at least 10 characters." };
  }

  try {
    const hash = await hashPassword(password);
    const rows = await db()`
      insert into admin_users (email, name, password_hash, role, active)
      values (${email}, ${name}, ${hash}, ${role}, true)
      on conflict (email) do nothing
      returning id
    `;
    if (!rows.length) return { error: "A user with this email already exists." };
  } catch (error) {
    console.error("Create user failed:", error instanceof Error ? error.message : error);
    return { error: "Could not create the user. Please try again." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function updateUser(formData: FormData) {
  const me = await requirePermission("users.manage");
  const id = Number(formData.get("id"));
  const role = readRole(formData.get("role"));
  const active = formData.get("active") === "on";
  if (!Number.isInteger(id) || !role) done("invalid");

  if (id === me.id && (role !== "admin" || !active)) done("self");
  if ((role !== "admin" || !active) && (await otherActiveAdmins(id)) === 0) {
    // Changing this user would leave nobody able to manage users.
    const [target] = await db()<{ role: Role; active: boolean }[]>`
      select role, active from admin_users where id = ${id}
    `;
    if (target?.role === "admin" && target.active) done("last-admin");
  }

  await db()`update admin_users set role = ${role}, active = ${active} where id = ${id}`;
  done("updated");
}

export async function resetUserPassword(formData: FormData) {
  await requirePermission("users.manage");
  const id = Number(formData.get("id"));
  const password = String(formData.get("password") ?? "");
  if (!Number.isInteger(id)) done("invalid");
  if (password.length < 10 || password.length > 200) done("short-password");
  const hash = await hashPassword(password);
  await db()`update admin_users set password_hash = ${hash} where id = ${id}`;
  done("password");
}

export async function deleteUser(formData: FormData) {
  const me = await requirePermission("users.manage");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) done("invalid");
  if (id === me.id) done("self");
  if ((await otherActiveAdmins(id)) === 0) done("last-admin");
  await db()`delete from admin_users where id = ${id}`;
  done("deleted");
}
