import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  Compass,
  FileCheck2,
  ScanLine,
} from "lucide-react";
import { MagneticButton, Reveal } from "@/components/animation";

const ESTIMATING_TOOLS = [
  {
    name: "Bluebeam",
    role: "PDF Takeoff & Markups",
    code: "CAD / PDF",
    icon: FileCheck2,
  },
  {
    name: "PlanSwift",
    role: "Digital Plan Measurement",
    code: "TAKEOFF",
    icon: ScanLine,
  },
  {
    name: "Xactimate",
    role: "Localized Cost Pricing",
    code: "PRICING",
    icon: Calculator,
  },
  {
    name: "On Center Software",
    role: "Commercial Multi-Trade",
    code: "ENTERPRISE",
    icon: Compass,
  },
] as const;

export function ApproachSection() {
  return (
    <section
      id="approach"
      className="approach-section"
      aria-labelledby="approach-heading"
    >
      <div className="approach-grid-bg" aria-hidden="true" />

      <div className="approach-container">
        <div className="approach-split">
          <Reveal variant="fade-up" className="approach-left">
            <div className="approach-eyebrow-row">
              <span className="wws-pill-badge">HOW WE APPROACH THE WORK</span>
              <span className="wws-section-index">11 / METHODOLOGY</span>
            </div>
            <h2 id="approach-heading" className="approach-heading">
              A Clear Approach to{" "}
              <span className="approach-accent">Construction Estimating</span>
            </h2>
            <div className="approach-cta">
              <MagneticButton fill="dark">
                <Link className="hero-cta-primary" href="/about/">
                  <span>About Good Estimating LLC</span>
                  <span className="hero-cta-circle" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={2.4} />
                  </span>
                </Link>
              </MagneticButton>
            </div>
          </Reveal>

          <Reveal variant="fade-up" delay={0.08} className="approach-right">
            <p className="approach-lead">
              A useful estimate starts with a shared understanding of the scope.
            </p>
            <p>
              We confirm the work you need estimated, including the required
              trades and relevant boundaries. Quantity-only takeoffs are
              distinguished from estimates that include material and labor
              pricing.
            </p>
            <p>
              Deliverables and timing are agreed before work begins, so you know
              what the estimating engagement covers.
            </p>
          </Reveal>
        </div>

        {/* Tools We Work With — 4 Icon Cards */}
        <div className="approach-tools">
          <div className="approach-tools-head">
            <span className="approach-tools-label">TOOLS WE WORK WITH</span>
            <span className="approach-tools-meta">
              INDUSTRY-STANDARD TAKEOFF &amp; COST SOFTWARE
            </span>
          </div>

          <Reveal
            variant="card"
            staggerChildren
            className="approach-tools-grid"
          >
            {ESTIMATING_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <div key={tool.name} className="tool-card">
                  <div className="tool-card-top">
                    <span className="tool-card-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="tool-card-code">{tool.code}</span>
                  </div>
                  <h3>{tool.name}</h3>
                  <p>{tool.role}</p>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
