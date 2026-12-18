import { FileSearch, FileSpreadsheet, UserCheck } from "lucide-react";
import { Reveal } from "@/components/animation";

const QC_CHECKS = [
  {
    code: "CHK-01",
    title: "Built from your documents",
    description:
      "Takeoffs are measured from your drawings, specifications, and addenda, never from rules of thumb. Anything unclear is flagged as an assumption.",
    icon: FileSearch,
  },
  {
    code: "CHK-02",
    title: "Reviewed before it ships",
    description:
      "A second estimator checks quantities, scope coverage, and pricing before the estimate is delivered.",
    icon: UserCheck,
  },
  {
    code: "CHK-03",
    title: "Standard tools, clear output",
    description:
      "We use industry-standard takeoff software and current cost data, and deliver editable Excel files you can audit line by line.",
    icon: FileSpreadsheet,
  },
] as const;

export function QualityControlSection() {
  return (
    <section
      id="quality-control"
      className="qc-section"
      aria-labelledby="qc-heading"
    >
      <div className="qc-grid-bg" aria-hidden="true" />
      <div className="qc-glow" aria-hidden="true" />

      <div className="qc-container">
        <div className="qc-header">
          <div className="qc-eyebrow-row">
            <span className="wws-pill-badge">QUALITY CONTROL</span>
            <span className="wws-section-index">09 / ACCURACY CHECKS</span>
          </div>
          <h2 id="qc-heading" className="qc-heading">
            How we keep{" "}
            <span className="qc-accent">every estimate accurate</span>
          </h2>
          <p className="qc-lead">
            Every estimate goes through the same checks, so the numbers you bid
            are numbers you can defend.
          </p>
        </div>

        <Reveal variant="card" staggerChildren className="qc-grid">
          {QC_CHECKS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.code} className="qc-card">
                <div className="qc-card-top">
                  <span className="qc-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <span className="qc-code">{item.code}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
