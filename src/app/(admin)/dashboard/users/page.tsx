import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  can,
  PERMISSION_LABEL,
  PERMISSIONS,
  ROLE_INFO,
  ROLES,
  type Role,
} from "@/lib/permissions";
import { fmtDate, timeAgo } from "../ui";
import { AddUserForm, UserRowActions } from "./user-forms";

export const metadata: Metadata = { title: "Users & Roles" };

type Row = {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  created_at: Date;
  last_login_at: Date | null;
};

const NOTICES: Record<string, { ok: boolean; text: string }> = {
  updated: { ok: true, text: "User updated." },
  password: { ok: true, text: "Password changed." },
  deleted: { ok: true, text: "User removed." },
  self: { ok: false, text: "You can't remove, deactivate or demote your own account." },
  "last-admin": { ok: false, text: "There must always be at least one active admin." },
  "short-password": { ok: false, text: "The new password must be at least 10 characters." },
  invalid: { ok: false, text: "Something went wrong. Please try again." },
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const me = await requirePermission("users.manage");
  const notice = NOTICES[(await searchParams).notice ?? ""];
  const users = await db()<Row[]>`
    select id, name, email, role, active, created_at, last_login_at
    from admin_users order by active desc, role, name
  `;

  return (
    <>
      <header className="adm-hero adm-hero-compact">
        <div className="adm-grid-bg" />
        <div className="adm-hero-inner">
          <p className="adm-eyebrow adm-in" style={{ "--i": 0 } as React.CSSProperties}>
            {"// Users & roles"}
          </p>
          <h1 className="adm-in" style={{ "--i": 1 } as React.CSSProperties}>
            Who can <em>access the dashboard.</em>
          </h1>
        </div>
      </header>

      <div className="adm-content">
        {notice && (
          <p className={`adm-alert ${notice.ok ? "adm-alert-ok" : "adm-alert-warn"}`} role="status">
            {notice.text}
          </p>
        )}

        <section className="adm-card adm-table-card adm-in" style={{ "--i": 2 } as React.CSSProperties}>
            <div className="adm-card-head" style={{ padding: "var(--space-5) var(--space-5) 0" }}>
              <h2>Team members ({users.length})</h2>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Last sign in</th>
                    <th style={{ textAlign: "right" }}>Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} className="adm-row" style={{ "--i": i } as React.CSSProperties}>
                      <td>
                        <strong className="adm-block" style={{ color: "var(--color-heading)", fontSize: "var(--fs-small)" }}>
                          {u.name}
                          {u.id === me.id && <span className="adm-you">You</span>}
                        </strong>
                        <small>{u.email}</small>
                      </td>
                      <td>
                        <span className={`adm-role adm-role-${u.role}`}>{ROLE_INFO[u.role].label}</span>
                        {!u.active && <span className="adm-block adm-off">Deactivated</span>}
                      </td>
                      <td>
                        {u.last_login_at ? (
                          <span title={fmtDate(u.last_login_at, true)}>{timeAgo(u.last_login_at)}</span>
                        ) : (
                          <span className="adm-muted">Never</span>
                        )}
                      </td>
                      <td>
                        <UserRowActions
                          id={u.id}
                          name={u.name}
                          role={u.role}
                          active={u.active}
                          isMe={u.id === me.id}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        </section>

        <div className="adm-users-grid">
          <AddUserForm />

        <section className="adm-card adm-table-card adm-in" style={{ "--i": 4 } as React.CSSProperties}>
          <div className="adm-card-head" style={{ padding: "var(--space-5) var(--space-5) 0" }}>
            <h2>What each role can do</h2>
          </div>
          <div className="adm-table-wrap">
            <table className="adm-table adm-matrix">
              <thead>
                <tr>
                  <th>Permission</th>
                  {ROLES.map((r) => (
                    <th key={r}>{ROLE_INFO[r].label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSIONS.map((p) => (
                  <tr key={p}>
                    <td>{PERMISSION_LABEL[p]}</td>
                    {ROLES.map((r) => (
                      <td key={r}>
                        {can(r, p) ? (
                          <Check size={18} className="adm-yes" aria-label="Yes" />
                        ) : (
                          <Minus size={18} className="adm-no" aria-label="No" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        </div>
      </div>
    </>
  );
}
