"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CloudUpload,
  LoaderCircle,
} from "lucide-react";
import { MagneticButton } from "@/components/animation";
import { business } from "@/content/business";
import { PROJECT_TYPES, SERVICES } from "@/lib/quote";
import { submitQuote, type QuoteState } from "@/app/actions/quote";

const subscribe = () => () => {};

export function HeroQuoteForm() {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [files, setFiles] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [clientError, setError] = useState("");
  const [state, formAction, pending] = useActionState(
    async (prev: QuoteState, data: FormData) => {
      const res = await submitQuote(prev, data);
      if (res?.ok) {
        formRef.current?.reset();
        setFiles([]);
      }
      return res;
    },
    undefined,
  );
  const error = clientError || (state && !state.ok ? state.error : "");
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  // React to the server's answer: clear the form on success, focus messages.
  // Move focus to the server's answer so screen readers announce it.
  useEffect(() => {
    if (!state) return;
    requestAnimationFrame(() =>
      (state.ok ? resultRef : errorRef).current?.focus(),
    );
  }, [state]);

  function addFileList(list: FileList | null) {
    if (!list || list.length === 0) return;
    const names = Array.from(list).map((f) => f.name);
    setFiles((prev) => Array.from(new Set([...prev, ...names])).slice(0, 10));
  }

  function removeFile(name: string) {
    setFiles((prev) => prev.filter((item) => item !== name));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get("fullName") ?? "").trim();
    const workEmail = String(data.get("workEmail") ?? "").trim();
    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      setError("Please enter your full name and a valid work email.");
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setError("");
    files.forEach((name) => data.append("fileNames", name));
    // Calling the action ourselves (instead of <form action>) keeps the
    // visitor's input in place if the server returns an error.
    startTransition(() => formAction(data));
  }

  return (
    <form
      id="hero-quote-form"
      className="hero-quote-form"
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
    >
      <input type="hidden" name="source" value="hero" />
      {/* Honeypot: hidden from people, filled in by spam bots */}
      <div className="hp-field" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="hq-row">
        <label className="hq-field">
          <span className="hq-label">
            FULL NAME <span className="hq-req" aria-hidden="true">*</span>
          </span>
          <input
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Your Name"
            required
            maxLength={200}
          />
        </label>
        <label className="hq-field">
          <span className="hq-label">
            WORK EMAIL <span className="hq-req" aria-hidden="true">*</span>
          </span>
          <input
            name="workEmail"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            required
            maxLength={200}
          />
        </label>
      </div>

      <label className="hq-field">
        <span className="hq-label">PROJECT TYPE</span>
        <div className="hq-select-wrap">
          <select name="projectType" defaultValue="Residential Construction">
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <ChevronDown
            size={17}
            strokeWidth={2}
            className="hq-select-chevron"
            aria-hidden="true"
          />
        </div>
      </label>

      <fieldset className="hq-services">
        <legend className="hq-label">SERVICE NEEDED</legend>
        <div className="hq-checks">
          {SERVICES.map((service) => (
            <label key={service} className="hq-check">
              <input
                type="checkbox"
                name="services"
                value={service}
                defaultChecked={service === "Cost Estimating"}
              />
              <span>{service}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="hq-field">
        <span className="hq-label">PROJECT DRAWINGS (OPTIONAL)</span>
        <div
          className={`hq-dropzone${isDragging ? " is-dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            addFileList(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          aria-label="List the PDF, CAD, DWG or spec files you will send"
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.dwg,.dxf,.cad,.doc,.docx,.xls,.xlsx,.zip,.png,.jpg,.jpeg"
            className="hq-file-input"
            tabIndex={-1}
            onChange={(e) => {
              addFileList(e.target.files);
              e.target.value = "";
            }}
          />
          <CloudUpload
            size={22}
            strokeWidth={1.9}
            className="hq-upload-icon"
            aria-hidden="true"
          />
          <span className="hq-upload-title">
            Select your PDF, CAD, DWG or Specs
          </span>
          <span className="hq-upload-sub">
            We&apos;ll reply with a link to send the files
          </span>
        </div>
      </div>

      {files.length > 0 && (
        <ul className="hq-file-list" aria-label="Selected plan files">
          {files.map((fileName) => (
            <li key={fileName}>
              <span title={fileName}>{fileName}</span>
              <button
                type="button"
                onClick={() => removeFile(fileName)}
                aria-label={`Remove ${fileName}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="form-error" role="alert" tabIndex={-1} ref={errorRef}>
          {error}
        </p>
      )}

      <MagneticButton fill="dark" fullWidth strength={6}>
        <button
          className="hq-submit"
          type="submit"
          disabled={!ready || pending}
        >
          {pending ? (
            <>
              <span>Sending…</span>
              <LoaderCircle
                size={17}
                strokeWidth={2.4}
                className="spin"
                aria-hidden="true"
              />
            </>
          ) : (
            <>
              <span>Request a Free Quote</span>
              <ArrowRight size={17} strokeWidth={2.4} aria-hidden="true" />
            </>
          )}
        </button>
      </MagneticButton>

      {state?.ok && (
        <div className="hq-result" ref={resultRef} tabIndex={-1} role="status">
          <p className="hq-result-title">
            <CheckCircle2 size={18} strokeWidth={2.4} aria-hidden="true" />{" "}
            Request received
          </p>
          <p className="hq-result-note">
            Thank you. Our estimating team will be in touch by email soon.
            Questions in the meantime? Email {business.email}.
          </p>
        </div>
      )}
    </form>
  );
}
