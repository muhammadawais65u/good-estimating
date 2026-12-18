import {
  Layers,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { Reveal, ScrollFillText } from "@/components/animation";

const REASONS = [
  {
    num: "01",
    title: "Experience that catches problems early",
    description:
      "Estimators with hands-on experience across residential, commercial, and industrial work spot scope gaps, drawing conflicts, and pricing issues before you submit.",
    icon: ShieldCheck,
  },
  {
    num: "02",
    title: "Priced for your location",
    description:
      "We price labor and materials for your project’s area, so your numbers reflect the market you’re bidding in.",
    icon: MapPin,
  },
  {
    num: "03",
    title: "Full CSI coverage",
    description:
      "One partner for every division, from sitework to specialties. No need to coordinate several estimators for a single bid.",
    icon: Layers,
  },
  {
    num: "04",
    title: "Free revisions for minor changes",
    description:
      "Addenda and revised drawings are part of bidding. We update your estimate at no charge for minor changes, and quote major scope changes upfront.",
    icon: RefreshCw,
  },
  {
    num: "05",
    title: "Flexible pricing, no long-term contract",
    description:
      "Pay per project with no minimums, or choose a monthly plan if you bid often.",
    icon: Sliders,
  },
  {
    num: "06",
    title: "Confidential by default",
    description:
      "Your project documents and pricing stay private, and we’ll sign an NDA on request.",
    icon: Lock,
  },
] as const;

export function WhyChooseSection() {
  return (
    <section
      id="why-us"
      className="why-section"
      aria-labelledby="why-heading"
    >
      <div className="why-container">
        <div className="why-header">
          <div className="why-eyebrow-row">
            <span className="about-pill-badge">WHY GOOD ESTIMATING</span>
            <span className="about-section-index">08 / WHY CHOOSE US</span>
          </div>
          <ScrollFillText as="h2" id="why-heading" className="why-heading">
            Why contractors{" "}
            <span data-accent className="about-heading-accent">
              outsource estimating to us
            </span>
          </ScrollFillText>
          <p className="why-lead">
            If you’re comparing construction estimating companies, here’s what
            should matter, and what we do about it.
          </p>
        </div>

        <Reveal variant="card" staggerChildren className="why-grid">
          {REASONS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.num} className="why-card">
                <div className="why-card-top">
                  <span className="why-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <span className="why-num">{item.num}</span>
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
