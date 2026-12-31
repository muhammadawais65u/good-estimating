"use client";

import { useState } from "react";
import {
  Calculator,
  CheckCircle2,
  FileSearch,
  Plus,
  Ruler,
  UserCheck,
} from "lucide-react";

const CHECK_STEPS = [
  {
    num: "01",
    title: "Scope read",
    description:
      "We read the drawings, specs, and addenda before measuring anything, and note what's in, what's out, and what's unclear.",
    icon: FileSearch,
  },
  {
    num: "02",
    title: "Takeoff",
    description:
      "Quantities are measured on your plans and color-coded, so the count can be checked by eye.",
    icon: Ruler,
  },
  {
    num: "03",
    title: "Pricing",
    description:
      "Labor, material, and equipment are priced with current rates for your project location.",
    icon: Calculator,
  },
  {
    num: "04",
    title: "Second review",
    description:
      "Another estimator checks quantities, scope coverage, and pricing, and sends back anything that doesn't hold up.",
    icon: UserCheck,
  },
  {
    num: "05",
    title: "Delivery",
    description:
      "You receive an editable Excel estimate, marked-up PDFs, and a clear list of inclusions, exclusions, and assumptions.",
    icon: CheckCircle2,
  },
] as const;

export function AboutCheckPipeline() {
  const [active, setActive] = useState(0);
  const progressPct = ((active + 1) / CHECK_STEPS.length) * 100;
  const current = CHECK_STEPS[active];

  return (
    <div className="abt-console">
      <div className="abt-console-head">
        <div className="abt-console-status">
          <span className="abt-console-dot" aria-hidden="true" />
          <span>
            STAGE {current.num} / 05 · {current.title.toUpperCase()}
          </span>
        </div>
        <div className="abt-console-pct">{Math.round(progressPct)}% VERIFIED</div>
      </div>

      <div className="abt-console-rail" aria-hidden="true">
        <span style={{ width: `${progressPct}%` }} />
      </div>

      <ol className="abt-console-grid">
        {CHECK_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === active;
          const isReached = idx <= active;
          return (
            <li key={step.num}>
              <button
                type="button"
                className={`abt-step-btn${isActive ? " is-active" : ""}${
                  isReached ? " is-reached" : ""
                }`}
                onClick={() => setActive(idx)}
                onMouseEnter={() => setActive(idx)}
              >
                <span className="abt-step-meta">
                  <span className="abt-step-num">{step.num}</span>
                  <span className="abt-step-icon" aria-hidden="true">
                    <Icon size={16} strokeWidth={2.1} />
                  </span>
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function AboutFaqAccordion({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="ab-faq-list">
      {items.map(([question, answer], idx) => {
        const isOpen = openIndex === idx;
        const panelId = `ab-faq-panel-${idx}`;
        const btnId = `ab-faq-btn-${idx}`;
        return (
          <div
            key={question}
            className={`ab-faq-item${isOpen ? " is-open" : ""}`}
          >
            <h3 className="ab-faq-q-wrap">
              <button
                id={btnId}
                type="button"
                className="ab-faq-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
              >
                <span className="ab-faq-num">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="ab-faq-q-text">{question}</span>
                <span className="ab-faq-plus" aria-hidden="true">
                  <Plus size={16} strokeWidth={2.4} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className="ab-faq-panel"
            >
              <div className="ab-faq-panel-inner">
                <p>{answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
