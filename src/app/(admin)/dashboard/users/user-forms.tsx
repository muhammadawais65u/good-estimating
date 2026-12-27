"use client";

import { useActionState, useRef, useState } from "react";
import { KeyRound, LoaderCircle, Trash2, UserPlus } from "lucide-react";
import {
  createUser,
  deleteUser,
  resetUserPassword,
  updateUser,
  type CreateUserState,
} from "@/app/actions/users";
import { ROLE_INFO, ROLES, type Role } from "@/lib/permissions";

export function AddUserForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [role, setRole] = useState<Role>("manager");
  const [state, action, pending] = useActionState(
    async (prev: CreateUserState, data: FormData) => {
      const res = await createUser(prev, data);
      if (res?.ok) {
        formRef.current?.reset();
        setRole("manager");
      }
      return res;
    },
    undefined,
  );

  return (
    <aside className="adm-card adm-in" style={{ "--i": 3 } as React.CSSProperties}>
      <div className="adm-card-head">
        <h2>Add a user</h2>
      </div>
      <form ref={formRef} action={action}>
        <label className="adm-field">
          <span className="adm-label">Name</span>
          <input name="name" required maxLength={100} autoComplete="off" />
        </label>
        <label className="adm-field">
          <span className="adm-label">Email</span>
          <input name="email" type="email" required maxLength={200} autoComplete="off" />
        </label>
        <label className="adm-field">
          <span className="adm-label">Role</span>
          <select
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_INFO[r].label}
              </option>
            ))}
          </select>
        </label>
        <p className="adm-help">{ROLE_INFO[role].description}</p>
        <label className="adm-field">
          <span className="adm-label">Temporary password</span>
          <input
            name="password"
            type="text"
            required
            minLength={10}
            maxLength={200}
            autoComplete="new-password"
            placeholder="At least 10 characters"
          />
        </label>
        <p className="adm-help">Share it with the person privately.</p>
        {state?.error && (
          <p className="adm-alert" role="alert">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="adm-alert adm-alert-ok" role="status" style={{ marginBottom: "var(--space-4)" }}>
            User added.
          </p>
        )}
        <button className="adm-btn adm-btn-block" type="submit" disabled={pending}>
          {pending ? (
            <><LoaderCircle size={16} className="adm-spin" aria-hidden="true" /> Adding…</>
          ) : (
            <><UserPlus size={16} aria-hidden="true" /> Add user</>
          )}
        </button>
      </form>
    </aside>
  );
}

export function UserRowActions({
  id,
  name,
  role,
  active,
  isMe,
}: {
  id: number;
  name: string;
  role: Role;
  active: boolean;
  isMe: boolean;
}) {
  const [showReset, setShowReset] = useState(false);

  if (isMe) {
    return (
      <div className="adm-user-row-actions">
        <span className="adm-muted adm-block">Your account</span>
      </div>
    );
  }

  return (
    <div className="adm-user-row-actions">
      <form action={updateUser} className="adm-user-row-actions">
        <input type="hidden" name="id" value={id} />
        <select name="role" defaultValue={role} aria-label={`Role for ${name}`}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_INFO[r].label}
            </option>
          ))}
        </select>
        <label className="adm-mini" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <input type="checkbox" name="active" defaultChecked={active} /> Active
        </label>
        <button className="adm-btn adm-btn-ghost adm-mini" type="submit">
          Save
        </button>
      </form>
      <button
        type="button"
        className="adm-btn adm-btn-ghost adm-mini"
        onClick={() => setShowReset((v) => !v)}
        aria-expanded={showReset}
        title="Set a new password"
      >
        <KeyRound size={14} aria-hidden="true" />
        <span className="adm-sr">Set password</span>
      </button>
      <form
        action={deleteUser}
        onSubmit={(e) => {
          if (!confirm(`Remove ${name}? They will lose dashboard access.`)) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button className="adm-btn adm-btn-danger adm-mini" style={{ marginTop: 0 }} type="submit" title="Remove user">
          <Trash2 size={14} aria-hidden="true" />
          <span className="adm-sr">Remove {name}</span>
        </button>
      </form>
      {showReset && (
        <form action={resetUserPassword} className="adm-user-row-actions" style={{ width: "100%" }}>
          <input type="hidden" name="id" value={id} />
          <input
            name="password"
            type="text"
            required
            minLength={10}
            maxLength={200}
            placeholder="New password (10+ chars)"
            aria-label={`New password for ${name}`}
            className="adm-mini"
            style={{ border: "var(--border-strong)", borderRadius: "var(--radius)", flex: 1 }}
          />
          <button className="adm-btn adm-mini" type="submit">
            Set
          </button>
        </form>
      )}
    </div>
  );
}
