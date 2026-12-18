import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { MagneticButton } from "@/components/animation";
import { business } from "@/content/business";

export function FinalCtaBanner() {
  return (
    <section
      id="quote"
      className="final-cta-section"
      aria-labelledby="final-cta-heading"
    >
      <div className="final-cta-container">
        <div className="final-cta-banner">
          <div className="final-cta-grid-bg" aria-hidden="true" />
          <div className="final-cta-glow" aria-hidden="true" />
          <div className="final-cta-hatch" aria-hidden="true" />

          <div className="final-cta-inner">
            <div className="final-cta-copy">
              <span className="wws-pill-badge">READY TO BID</span>
              <h2 id="final-cta-heading">
                Send your plans.{" "}
                <span className="final-cta-accent">
                  Get a fixed quote today.
                </span>
              </h2>
              <p>
                Share your drawings, scope, and bid deadline. We’ll confirm a
                fixed price and your 24–48 hour delivery schedule before work
                begins.
              </p>
            </div>

            <div className="final-cta-actions">
              <MagneticButton fill="dark">
                <Link className="hero-cta-primary" href="/get-a-quote/">
                  <span>Get My Free Quote</span>
                  <span className="hero-cta-circle" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={2.4} />
                  </span>
                </Link>
              </MagneticButton>

              <div className="final-cta-direct">
                <a href={`mailto:${business.email}`}>
                  <Mail size={14} strokeWidth={2.2} aria-hidden="true" />
                  <span>{business.email}</span>
                </a>
                <a href={business.tel}>
                  <Phone size={14} strokeWidth={2.2} aria-hidden="true" />
                  <span>{business.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
