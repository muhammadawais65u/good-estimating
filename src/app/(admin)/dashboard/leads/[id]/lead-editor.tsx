"use client";

import { useActionState } from "react";
import { Check, Eye, LoaderCircle, Trash2 } from "lucide-react";
import { deleteLead, updateLead } from "@/app/actions/leads";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/db-types";
import { STATUS_LABEL as LABEL } from "../../ui";

export function LeadEditor({
  id,
  status,
  adminNotes,
  updated,
  canEdit,
  canDelete,
}: {
  id: number;
  status: LeadStatus;
  adminNotes: string;
  updated: string;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const [state, action, pending] = useActionState(updateLead, undefined);

  return (
    <aside className="adm-card adm-editor adm-in" style={{ "--i": 4 } as React.CSSProperties}>
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <div className="adm-card-head">
          <h2>Manage</h2>
          {!canEdit && (
            <span className="adm-readonly">
              <Eye size={14} aria-hidden="true" /> View only
            </span>
          )}
        </div>
        {/* A disabled fieldset disables every control inside it */}
        <fieldset className="adm-plain" disabled={!canEdit}>
          <fieldset className="adm-status-pick">
            <legend className="adm-label">Status</legend>
            {LEAD_STATUSES.map((s) => (
              <label key={s} className={`adm-status-opt adm-opt-${s}`}>
                <input type="radio" name="status" value={s} defaultChecked={s === status} />
                <span>{LABEL[s]}</span>
              </label>
            ))}
          </fieldset>
          <label className="adm-field">
            <span className="adm-label">Private notes</span>
            <textarea
              name="admin_notes"
              rows={6}
              maxLength={5000}
              defaultValue={adminNotes}
              placeholder={canEdit ? "Call summary, quoted amount, follow-up date…" : "No notes yet."}
            />
          </label>
          {canEdit && (
            <button className="adm-btn adm-btn-block" type="submit" disabled={pending}>
              {pending ? (
                <><LoaderCircle size={16} className="adm-spin" aria-hidden="true" /> Saving…</>
              ) : (
                <><Check size={16} aria-hidden="true" /> Save changes</>
              )}
            </button>
          )}
        </fieldset>
        <p className="adm-save-msg" role="status">
          {state?.ok
            ? "Saved."
            : state?.error ??
              (canEdit
                ? `Last updated ${updated}`
                : "Your role can view requests but not change them.")}
        </p>
      </form>
      {canDelete && (
        <form
          action={deleteLead}
          onSubmit={(e) => {
            if (!confirm(`Delete request #${id}? This cannot be undone.`)) e.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={id} />
          <button className="adm-btn adm-btn-danger adm-btn-block" type="submit">
            <Trash2 size={16} aria-hidden="true" /> Delete request
          </button>
        </form>
      )}
    </aside>
  );
}
