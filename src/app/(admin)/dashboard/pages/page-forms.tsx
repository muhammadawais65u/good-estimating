"use client";

import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FileUp, LoaderCircle } from "lucide-react";
import { createFromWord, createPage } from "@/app/actions/pages";
import { pageFromWord } from "@/lib/pages/word";

export function ConfirmButton({ message, children }: { message: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      className="adm-btn adm-btn-sm adm-btn-ghost"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function WordImportForm({ livePaths, disabled }: { livePaths: string[]; disabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const docx = data.get("docx") as File;
    const photo = data.get("photo") as File;
    const kind = data.get("kind") === "trade" ? "trade" : "service";
    setError("");
    if (!/\.docx$/i.test(docx.name)) {
      setError("Choose a .docx Word file. Save an old .doc file as .docx first.");
      return;
    }
    setBusy(true);
    try {
      const page = await pageFromWord(docx, photo, kind, livePaths);
      const res = await createFromWord({
        name: page.name,
        kind,
        path: page.path,
        doc: JSON.stringify(page.doc),
      });
      if (!res.ok) throw new Error(res.error);
      sessionStorage.setItem(`import-notes:${res.path}`, JSON.stringify(page.notes));
      router.push(`/page-editor/?path=${encodeURIComponent(res.path)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The import failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <div>
          <h2>Import from Word</h2>
          <p className="adm-small">
            Upload a page as a .docx file. Each Heading 2 becomes a section in the website&apos;s
            design: cards, tables, tick lists, the animated steps, the FAQ and the quote form. The
            Google title, description, page address and image text come from the table at the top of
            the file. The text is copied as it is, and the page is saved as a <strong>draft</strong>{" "}
            and opened for you to review.
          </p>
        </div>
      </div>
      <form onSubmit={submit}>
        <div className="adm-import-grid">
          <label className="adm-field">
            <span className="adm-label">Page type *</span>
            <select name="kind" defaultValue="trade">
              <option value="trade">Trade</option>
              <option value="service">Service</option>
            </select>
          </label>
          <label className="adm-field">
            <span className="adm-label">Word file (.docx) *</span>
            <input type="file" name="docx" accept=".docx" required />
          </label>
          <label className="adm-field">
            <span className="adm-label">Main photo *</span>
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required />
          </label>
        </div>
        {error && (
          <p className="adm-alert" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="adm-btn" disabled={busy || disabled}>
          {busy ? <LoaderCircle size={18} className="adm-spin" /> : <FileUp size={18} />}
          {busy ? "Building the page…" : "Generate Draft"}
        </button>
      </form>
    </section>
  );
}

export function CopyPageForm({
  pages,
  disabled,
}: {
  pages: { path: string; name: string }[];
  disabled: boolean;
}) {
  const [state, action, pending] = useActionState(createPage, undefined);
  return (
    <section className="adm-card">
      <div className="adm-card-head">
        <div>
          <h2>New page without a Word file</h2>
          <p className="adm-small">Copies the design of a page you already have, as a draft.</p>
        </div>
      </div>
      <form action={action}>
        <div className="adm-import-grid is-four">
          <label className="adm-field">
            <span className="adm-label">Page name *</span>
            <input name="name" required maxLength={100} placeholder="Masonry" />
          </label>
          <label className="adm-field">
            <span className="adm-label">Page type *</span>
            <select name="kind" defaultValue="trade">
              <option value="trade">Trade</option>
              <option value="service">Service</option>
            </select>
          </label>
          <label className="adm-field">
            <span className="adm-label">Address (optional)</span>
            <input name="slug" maxLength={80} placeholder="masonry-estimating-services" />
          </label>
          <label className="adm-field">
            <span className="adm-label">Copy design from *</span>
            <select name="from" defaultValue="/services/concrete-estimating-services/">
              {pages.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {state?.error && (
          <p className="adm-alert" role="alert">
            {state.error}
          </p>
        )}
        <button type="submit" className="adm-btn" disabled={pending || disabled}>
          {pending ? "Creating…" : "Create Draft"}
        </button>
      </form>
    </section>
  );
}
