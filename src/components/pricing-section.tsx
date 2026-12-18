import Link from "next/link";
import { ArrowUpRight, Check, Clock, Minus } from "lucide-react";
import { MagneticButton, Reveal, ScrollFillText } from "@/components/animation";

const PRICING_PLANS = [
  {
    tag: "BEST FOR OCCASIONAL BIDDERS",
    title: "Pay per project",
    description:
      "A fixed price per estimate based on scope and plan size, quoted before work starts. No contract, no subscription, no minimums.",
    cta: "Get a Project Quote",
    href: "/get-a-quote/",
    featured: false,
  },
  {
    tag: "BEST FOR WEEKLY BIDDERS",
    title: "Monthly estimating plan",
    description:
      "A dedicated estimator handles an agreed number of projects each month, often for a fraction of the cost of an in-house hire. Priced to fit your bid volume.",
    cta: "Discuss a Monthly Plan",
    href: "/get-a-quote/",
    featured: true,
  },
  {
    tag: "BEST FOR TIGHT BID DATES",
    title: "Rush delivery",
    description:
      "Bid due tomorrow? Tell us your deadline when you upload and we’ll confirm whether we can meet it. Rush estimates carry an additional fee, quoted upfront.",
    cta: "Request Rush Delivery",
    href: "/get-a-quote/",
    featured: false,
  },
] as const;

const COMPARISON_ROWS = [
  {
    factor: "Cost",
    inHouse: "Salary, benefits, software, and training",
    goodEstimating: "Pay per project or monthly plan",
  },
  {
    factor: "Capacity",
    inHouse: "One person, fixed hours",
    goodEstimating: "Scales with your bid volume",
  },
  {
    factor: "Trade coverage",
    inHouse: "Limited to their experience",
    goodEstimating: "All CSI divisions",
  },
  {
    factor: "Software",
    inHouse: "License and training costs",
    goodEstimating: "Included",
  },
  {
    factor: "Commitment",
    inHouse: "Long-term employment",
    goodEstimating: "No long-term contract",
  },
] as const;

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="pricing-section"
      aria-labelledby="pricing-heading"
    >
      <div className="pricing-container">
        <div className="pricing-header">
          <div className="pricing-eyebrow-row">
            <span className="about-pill-badge">PRICING</span>
            <span className="about-section-index">10 / RATES &amp; TURNAROUND</span>
          </div>
          <ScrollFillText
            as="h2"
            id="pricing-heading"
            className="pricing-heading"
          >
            Construction estimating{" "}
            <span data-accent className="about-heading-accent">
              pricing
            </span>
          </ScrollFillText>
          <p className="pricing-lead">
            How much does a construction estimate cost? It depends on scope and
            plan size, so every project gets a fixed quote after we review your
            documents. You’ll know the price before we start.
          </p>
        </div>

        {/* 3 Pricing Tiers */}
        <Reveal variant="card" staggerChildren className="pricing-grid">
          {PRICING_PLANS.map((plan) => (
            <article
              key={plan.title}
              className={`pricing-card${plan.featured ? " is-featured" : ""}`}
            >
              <span className="pricing-tag">{plan.tag}</span>
              <h3>{plan.title}</h3>
              <p>{plan.description}</p>
              <div className="pricing-card-cta">
                <MagneticButton
                  fill={plan.featured ? "dark" : "accent"}
                  fullWidth
                  strength={6}
                >
                  <Link
                    href={plan.href}
                    className={`pricing-btn${plan.featured ? " is-featured" : ""}`}
                  >
                    <span>{plan.cta}</span>
                    <ArrowUpRight size={17} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </MagneticButton>
              </div>
            </article>
          ))}
        </Reveal>

        {/* Turnaround Note Strip */}
        <Reveal variant="fade-up" className="pricing-turnaround">
          <span className="pricing-clock-icon" aria-hidden="true">
            <Clock size={18} strokeWidth={2.2} />
          </span>
          <p>
            Most estimates are delivered in <strong>24 to 48 hours</strong>.
            Larger or more complex projects may take longer, and we confirm the
            date before work begins.
          </p>
        </Reveal>

        {/* In-house vs Good Estimating Comparison Table */}
        <Reveal variant="fade-up" className="pricing-compare-wrap">
          <div className="pricing-compare-head">
            <h3>In-house estimator vs. Good Estimating</h3>
          </div>
          <div className="pricing-table-scroll">
            <table className="pricing-table">
              <thead>
                <tr>
                  <th scope="col">Factor</th>
                  <th scope="col">In-house estimator</th>
                  <th scope="col" className="col-ge">
                    Good Estimating
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.factor}>
                    <th scope="row" className="col-factor">
                      {row.factor}
                    </th>
                    <td className="col-inhouse">
                      <span className="cmp-cell">
                        <Minus
                          size={14}
                          strokeWidth={2.4}
                          className="cmp-minus"
                          aria-hidden="true"
                        />
                        <span>{row.inHouse}</span>
                      </span>
                    </td>
                    <td className="col-ge">
                      <span className="cmp-cell">
                        <span className="cmp-check" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        <span>{row.goodEstimating}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
