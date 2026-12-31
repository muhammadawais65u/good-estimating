"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { MagneticButton } from "@/components/animation";
import { submitQuote, type QuoteState } from "@/app/actions/quote";

const SERVICE_OPTIONS = [
  "Construction Bid Estimating",
  "Quantity & Material Takeoffs",
  "Construction Cost Estimating",
  "Preliminary & Conceptual Estimates",
  "Bid Management Support",
  "MEP Estimating",
  "I'm not sure yet",
] as const;

const PROJECT_TYPE_OPTIONS = [
  { label: "Residential", value: "Residential Construction" },
  { label: "Commercial", value: "Commercial Construction" },
  { label: "Industrial and logistics", value: "Industrial Construction" },
  { label: "Civil and institutional", value: "Civil / Infrastructure" },
] as const;

export function ServicesQuoteForm({
  defaultService = "Construction Bid Estimating",
  submitLabel = "Get My Free Quote",
}: {
  defaultService?: string;
  submitLabel?: string;
} = {}) {
  const [files, setFiles] = useState<string[]>([]);
  const [clientError, setClientError] = useState("");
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

  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const error = clientError || (state && !state.ok ? state.error : "");

  useEffect(() => {
    if (!state) return;
    requestAnimationFrame(() =>
      (state.ok ? resultRef : errorRef).current?.focus(),
    );
  }, [state]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = new FormData(event.currentTarget);
    const fullName = String(raw.get("fullName") ?? "").trim();
    const workEmail = String(raw.get("workEmail") ?? "").trim();

    if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      setClientError("Please enter your full name and a valid work email.");
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }

    setClientError("");
    const serviceSelected = String(raw.get("serviceNeeded") ?? "");
    const payload = new FormData();
    payload.set("source", "quote");
    payload.set("website", String(raw.get("website") ?? ""));
    payload.set("fullName", fullName);
    payload.set("workEmail", workEmail);
    payload.set("projectType", String(raw.get("projectType") ?? ""));
    payload.set(
      "services",
      serviceSelected.includes("Takeoff")
        ? "Quantity Takeoffs"
        : "Cost Estimating",
    );
    payload.set("notes", `Services page inquiry — Service needed: ${serviceSelected}`);
    files.forEach((name) => payload.append("fileNames", name));

    startTransition(() => formAction(payload));
  }

  return (
    <form
      ref={formRef}
      className="sv2-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="hp-field" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="sv2-field" htmlFor="sv2-name">
        <span>Full name</span>
        <input
          id="sv2-name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          required
          maxLength={200}
        />
      </label>

      <label className="sv2-field" htmlFor="sv2-email">
        <span>Work email</span>
        <input
          id="sv2-email"
          name="workEmail"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          required
          maxLength={200}
        />
      </label>

      <label className="sv2-field" htmlFor="sv2-service">
        <span>Service needed</span>
        <select
          id="sv2-service"
          name="serviceNeeded"
          defaultValue={defaultService}
        >
          {SERVICE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>

      <label className="sv2-field" htmlFor="sv2-type">
        <span>Project type</span>
        <select id="sv2-type" name="projectType">
          {PROJECT_TYPE_OPTIONS.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="sv2-field is-full" htmlFor="sv2-files">
        <span>Upload plans (PDF, DWG, DXF or ZIP)</span>
        <input
          id="sv2-files"
          name="plans"
          type="file"
          multiple
          accept=".pdf,.dwg,.dxf,.zip"
          onChange={(e) => {
            const list = e.currentTarget.files;
            if (!list) return;
            setFiles(Array.from(list).map((f) => f.name).slice(0, 10));
          }}
        />
        {files.length > 0 && (
          <span className="sv2-file-list">{files.join(" · ")}</span>
        )}
      </label>

      <div className="sv2-submit-wrap is-full">
        <MagneticButton fill="dark" fullWidth>
          <button
            className="sv2-submit-btn"
            type="submit"
            disabled={pending}
          >
            <span>{pending ? "Sending..." : submitLabel}</span>
            <span className="sv2-submit-circle" aria-hidden="true">
              {pending ? (
                <LoaderCircle size={16} className="sv2-spin" />
              ) : (
                <ArrowUpRight size={17} strokeWidth={2.4} />
              )}
            </span>
          </button>
        </MagneticButton>
      </div>

      {error && (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="sv2-form-error is-full"
        >
          {error}
        </p>
      )}

      {state?.ok && (
        <div
          ref={resultRef}
          tabIndex={-1}
          role="status"
          className="sv2-form-success is-full"
        >
          <CheckCircle2 size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>
            Received — an estimator will review your scope and reply with a
            fixed price and delivery date.
          </span>
        </div>
      )}

      <small className="sv2-form-note is-full">
        By submitting, you agree to our{" "}
        <Link href="/contact/">Privacy Policy</Link>. We never share your plans.
      </small>
    </form>
  );
}
