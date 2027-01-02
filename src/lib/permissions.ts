/**
 * Roles and what each one may do. Client-safe (no server imports), so the UI
 * can hide buttons; the server re-checks every action with requirePermission().
 */
export const ROLES = ["admin", "manager", "viewer"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  "leads.view",
  "leads.edit",
  "leads.delete",
  "pages.edit",
  "users.manage",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const GRANTS: Record<Role, readonly Permission[]> = {
  admin: ["leads.view", "leads.edit", "leads.delete", "pages.edit", "users.manage"],
  manager: ["leads.view", "leads.edit", "pages.edit"],
  viewer: ["leads.view"],
};

export function can(role: Role, permission: Permission) {
  return GRANTS[role]?.includes(permission) ?? false;
}

export const ROLE_INFO: Record<Role, { label: string; description: string }> = {
  admin: {
    label: "Admin",
    description: "Full access, including adding and removing dashboard users.",
  },
  manager: {
    label: "Manager",
    description: "Can work on quote requests and edit website pages.",
  },
  viewer: {
    label: "Viewer",
    description: "Read-only access to quote requests.",
  },
};

export const PERMISSION_LABEL: Record<Permission, string> = {
  "leads.view": "View quote requests",
  "leads.edit": "Change status & notes",
  "leads.delete": "Delete requests",
  "pages.edit": "Edit website pages",
  "users.manage": "Manage users & roles",
};
