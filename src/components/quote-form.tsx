"use client";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MagneticButton } from "@/components/animation";
import { TRADES } from "@/lib/quote";
import { submitQuote, type QuoteState } from "@/app/actions/quote";
const subscribe = () => () => {};
export function QuoteForm() {
  // Do not allow a native GET submission to put enquiry details in the URL
  // before hydration or when JavaScript is disabled.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [clientError, setError] = useState("");
  const [state, formAction, pending] = useActionState(
    async (prev: QuoteState, data: FormData) => {
      const res = await submitQuote(prev, data);
      if (res?.ok) {
        formRef.current?.reset();
      }
      return res;
    },
    undefined,
  );
  const error = clientError || (state && !state.ok ? state.error : "");
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  // Move focus to the server's answer so screen readers announce it.
  useEffect(() => {
    if (!state) return;
    requestAnimationFrame(() =>
      (state.ok ? resultRef : errorRef).current?.focus(),
    );
  }, [state]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (k: string) => String(data.get(k) ?? "").trim();
    if (
      !read("name") ||
      !read("location") ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(read("email")) ||
      !data.getAll("trades").length
    ) {
      setError(
        "Enter your name, a valid email, project location and at least one trade.",
      );
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setError("");
    // Calling the action ourselves keeps the input in place on a server error.
    startTransition(() => formAction(data));
  }

  return (
    <form
      className="quote-form"
      ref={formRef}
      onSubmit={submit}
      noValidate
    >
      <input type="hidden" name="source" value="quote" />
      {/* Honeypot: hidden from people, filled in by spam bots */}
      <div className="hp-field" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <p className="form-intro">
        Fields marked * are required. Your request goes straight to our
        estimating team.
      </p>
      <div className="form-grid">
        <label>
          Name *
          <input name="name" autoComplete="name" required maxLength={200} />
        </label>
        <label>
          Company <span>(optional)</span>
          <input name="company" autoComplete="organization" maxLength={200} />
        </label>
        <label>
          Email *
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
          />
        </label>
        <label>
          Phone <span>(optional)</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={200} />
        </label>
        <label>
          Project location *
          <input
            name="location"
            placeholder="City and state"
            required
            maxLength={200}
          />
        </label>
        <label>
          Bid deadline <span>(optional)</span>
          <input name="deadline" type="date" />
        </label>
      </div>
      <fieldset>
        <legend>Required trade(s) *</legend>
        <div className="trade-options">
          {TRADES.map((trade) => (
            <label key={trade}>
              <input type="checkbox" name="trades" value={trade} />
              {trade}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        Plans/document link <span>(optional)</span>
        <input
          name="plans"
          type="url"
          placeholder="https://"
          maxLength={2000}
          aria-describedby="plans-help"
        />
      </label>
      <p id="plans-help" className="small">
        Use a shareable document link and check that we can access it.
      </p>
      <label>
        Project notes <span>(optional)</span>
        <textarea
          name="notes"
          rows={5}
          maxLength={3000}
          placeholder="Tell us the scope, available documents and whether you need quantities, costs or both."
        />
      </label>
      {error && (
        <p className="form-error" role="alert" tabIndex={-1} ref={errorRef}>
          {error}
        </p>
      )}
      <MagneticButton fill="dark">
        <button className="button" type="submit" disabled={!ready || pending}>
          {pending ? "Sending…" : "Send Request"}{" "}
          <span aria-hidden="true">↗</span>
        </button>
      </MagneticButton>
      <noscript>
        <p>
          Sending this form requires JavaScript. Please send your project
          details and plans directly to info@goodestimatings.com.
        </p>
      </noscript>
      {state?.ok && (
        <div
          className="quote-result"
          ref={resultRef}
          tabIndex={-1}
          role="status"
        >
          <h2>Thank you — your request was sent</h2>
          <p>
            Our estimating team has your project details and will be in touch
            by email soon. If you have plans to share, reply to our email or
            send them to info@goodestimatings.com.
          </p>
        </div>
      )}
    </form>
  );
}
