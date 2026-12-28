import Link from "next/link";
import {
  Activity,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Upload,
} from "lucide-react";

export type WorkflowIconName =
  | "upload"
  | "quote"
  | "measure"
  | "deliver"
  | "graph";

export interface HowItWorksItem {
  title: string;
  description: string;
  icon: WorkflowIconName;
  linkLabel?: string;
  linkHref?: string;
}

export interface HowItWorksBandProps {
  eyebrow?: string;
  heading: string;
  intro?: string;
  items: readonly HowItWorksItem[];
  footnote?: string;
  showGraphLink?: boolean;
}

function StepIcon({ name }: { name: WorkflowIconName }) {
  switch (name) {
    case "upload":
      return <Upload size={19} strokeWidth={2} aria-hidden="true" />;
    case "quote":
      return <FileCheck2 size={19} strokeWidth={2} aria-hidden="true" />;
    case "measure":
      return <Calculator size={19} strokeWidth={2} aria-hidden="true" />;
    case "deliver":
      return <CheckCircle2 size={19} strokeWidth={2} aria-hidden="true" />;
    case "graph":
      return <Activity size={19} strokeWidth={2} aria-hidden="true" />;
  }
}

/**
 * Reusable inner-page "How it works" dark editorial 2x2 icon-row band.
 * Links cleanly to the interactive workflow graph on the homepage (/#process).
 */
export function HowItWorksBand({
  eyebrow = "WORKFLOW",
  heading,
  intro,
  items,
  footnote,
  showGraphLink = true,
}: HowItWorksBandProps) {
  return (
    <section className="hiw-band">
      <div className="hiw-grid-bg" aria-hidden="true" />
      <div className="hiw-container">
        <div className="hiw-head">
          <span className="hiw-pill">{eyebrow}</span>
          <h2>{heading}</h2>
          {intro && <p className="hiw-intro">{intro}</p>}
        </div>

        <div className="hiw-items">
          {items.map((item) => (
            <div key={item.title} className="hiw-item">
              <span className="hiw-icon" aria-hidden="true">
                <StepIcon name={item.icon} />
              </span>
              <div className="hiw-copy">
                <h3>{item.title}</h3>
                <p>
                  {item.description}
                  {item.linkLabel && item.linkHref && (
                    <>
                      {" "}
                      <Link className="hiw-inline-link" href={item.linkHref}>
                        {item.linkLabel}
                      </Link>
                    </>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>

        {(footnote || showGraphLink) && (
          <div className="hiw-foot">
            {footnote && <p className="hiw-footnote">{footnote}</p>}
            {showGraphLink && (
              <Link className="hiw-graph-link" href="/#process">
                View our interactive step-by-step workflow graph on the homepage
                →
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
