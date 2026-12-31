import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Building,
  Check,
  Eye,
  Factory,
  FileCheck,
  Home,
  Landmark,
  Lock,
  Users,
} from "lucide-react";
import { Breadcrumbs, JsonLd } from "@/lib/seo";
import {
  MagneticButton,
  Reveal,
  ScrollFillText,
  TextReveal,
} from "@/components/animation";
import {
  AboutCheckPipeline,
  AboutFaqAccordion,
} from "@/components/about-interactive";
import {
  ProcessWorkflow,
  type WorkflowStep,
} from "@/components/process-workflow";
import { business } from "@/content/business";
import "./about.css";
import "./about-editorial.css";

export const metadata: Metadata = {
  title: "Construction Estimating Company | About Good Estimating",
  description:
    "Good Estimating is a construction estimating company for U.S. contractors and developers. See how we work and how every estimate is checked.",
  keywords: [
    "construction estimating company",
    "outsourced construction estimating",
    "construction estimators",
    "construction estimating team",
  ],
  alternates: {
    canonical: `${business.url}/about/`,
  },
  openGraph: {
    title: "Construction Estimating Company | About Good Estimating",
    description:
      "Good Estimating is a construction estimating company for U.S. contractors and developers. See how we work and how every estimate is checked.",
    url: `${business.url}/about/`,
    siteName: business.name,
    locale: "en_US",
    type: "website",
  },
};

const PRINCIPLES = [
  {
    num: "01",
    title: "Show the work",
    description:
      "Every quantity in your Excel file ties back to a marked-up plan. If you want to know where a number came from, you can see it.",
    icon: Eye,
  },
  {
    num: "02",
    title: "Say what we don't know",
    description:
      "Drawings have gaps. When something is missing or two sheets disagree, we list it as an assumption or flag it as a question. We don't bury a guess in the total.",
    icon: AlertCircle,
  },
  {
    num: "03",
    title: "Two sets of eyes",
    description:
      "The person who measured the job doesn't sign off on it alone. A second estimator reviews every estimate before you get it.",
    icon: Users,
  },
  {
    num: "04",
    title: "Agree on the price first",
    description:
      "You get a fixed quote and a delivery date before any work starts. Nothing begins until you approve it.",
    icon: FileCheck,
  },
  {
    num: "05",
    title: "Keep your plans private",
    description:
      "Your drawings and pricing stay confidential, and we'll sign an NDA on request.",
    icon: Lock,
  },
] as const;

const SECTORS = [
  {
    num: "01",
    title: "Residential",
    description:
      "custom homes, townhomes, apartments, renovations, and additions",
    icon: Home,
  },
  {
    num: "02",
    title: "Commercial",
    description: "offices, retail, restaurants, hotels, and medical space",
    icon: Building,
  },
  {
    num: "03",
    title: "Industrial",
    description:
      "warehouses, cold storage, manufacturing plants, and data centers",
    icon: Factory,
  },
  {
    num: "04",
    title: "Civil and institutional",
    description:
      "site development, schools, hospitals, and government buildings",
    icon: Landmark,
  },
] as const;

const OUTSOURCE_REASONS = [
  {
    num: "01",
    lead: "You bid more often.",
    text: "Measuring no longer limits how many jobs you can chase.",
  },
  {
    num: "02",
    lead: "Your cost follows your workload.",
    text: "You pay for estimates when you need them, not for a salary in slow months.",
  },
  {
    num: "03",
    lead: "You get every trade.",
    text: "One contact covers all CSI divisions, including the ones you rarely price.",
  },
  {
    num: "04",
    lead: "You skip the software bill.",
    text: "Takeoff tools and cost data are part of the service.",
  },
  {
    num: "05",
    lead: "You get a second opinion.",
    text: "An outside set of eyes can catch what a familiar one reads past.",
  },
] as const;

const WORK_WITH = [
  {
    lead: "General contractors",
    text: "who need full-project estimates or help with overflow bids.",
  },
  {
    lead: "Subcontractors and specialty trades",
    text: "who need takeoffs and pricing for their own scope.",
  },
  {
    lead: "Builders and developers",
    text: "who need budgets before and during design.",
  },
  {
    lead: "Architects and engineers",
    text: "who want a cost check while the drawings can still change.",
  },
  {
    lead: "Owners and investors",
    text: "who want independent numbers to compare against bids.",
  },
] as const;

const START_STEPS: readonly WorkflowStep[] = [
  {
    num: "01",
    tag: "STEP 01",
    title: "Send your plans",
    description:
      "PDF, DWG, and DXF files all work, or you can share a Dropbox or Google Drive link.",
    metric: "PDF · DWG · DXF · CLOUD LINK",
    percent: 33,
    icon: "upload",
    bars: [92, 34, 20],
  },
  {
    num: "02",
    tag: "STEP 02",
    title: "Get a fixed quote",
    description:
      "We review the scope and reply with a price and a delivery date.",
    metric: "FIXED PRICE · DELIVERY DATE",
    percent: 67,
    icon: "review",
    bars: [95, 88, 42],
  },
  {
    num: "03",
    tag: "STEP 03",
    title: "Approve, and we start",
    description:
      "Our estimators do the measuring and pricing. Most estimates are delivered in 24 to 48 hours, and larger projects may take longer.",
    metric: "24–48 HRS · 2ND-ESTIMATOR QA",
    percent: 100,
    icon: "deliver",
    bars: [100, 96, 100],
  },
];

const ABOUT_FAQS = [
  [
    "Do you replace an in-house estimator?",
    "We can, but we don't have to. If you have no estimator, send us everything. If you do, send us the overflow, unfamiliar trades, or jobs with tight dates.",
  ],
  [
    "Will I work with the same estimator every time?",
    "On a monthly plan, yes. You get a dedicated estimator who learns your templates and preferences. On single projects, we assign the estimator whose trade experience fits the job.",
  ],
  [
    "Do you only work with large contractors?",
    "No. We price single-trade scopes for small subcontractors as well as full projects for general contractors and developers. There's no minimum on pay-per-project work.",
  ],
] as const;

export default function AboutPage() {
  return (
    <div className="about-page">
      {/* 01. Split Editorial Manifesto Hero */}
      <section className="abt-hero">
        <div className="ab-grid-bg" aria-hidden="true" />
        <div className="ab-hero-glow" aria-hidden="true" />

        <div className="ab-container">
          <Breadcrumbs label="About Us" path="/about/" />

          <div className="abt-hero-grid">
            <div>
              <div className="ab-eyebrow-row">
                <span className="ab-pill-dark">ABOUT US</span>
                <span className="ab-index-dark">NATIONWIDE · ALL 50 STATES</span>
              </div>

              <TextReveal
                as="h1"
                variant="lines"
                scroll={false}
                delay={0.1}
                className="abt-hero-title"
              >
                About Good Estimating –{" "}
                <span className="ab-accent">
                  Construction Estimating Experts
                </span>
              </TextReveal>

              <p className="abt-hero-lead">
                Good Estimating is a construction estimating company that
                prepares quantity takeoffs and cost estimates for contractors,
                subcontractors, and developers across the United States. You
                send the plans. We measure, price, and check the work, then hand
                you an estimate you can open, audit, and bid from.
              </p>

              <div className="abt-hero-actions">
                <MagneticButton fill="dark">
                  <Link className="ab-cta-primary" href="/get-a-quote/">
                    <span>Get My Free Quote</span>
                    <span className="ab-cta-circle" aria-hidden="true">
                      <ArrowUpRight size={17} strokeWidth={2.4} />
                    </span>
                  </Link>
                </MagneticButton>

                <Link className="ab-cta-secondary" href="/services/">
                  <span>See Our Services</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="abt-hero-visual">
              <div className="abt-photo-shell">
                <div className="abt-photo-inner img-zoom">
                  <Image
                    src="/images/about-blueprints.jpg"
                    alt="Construction estimators reviewing a marked-up building plan"
                    width={900}
                    height={1125}
                    priority
                    quality={78}
                    sizes="(max-width: 1024px) 92vw, 420px"
                    className="ab-cover-img"
                  />
                </div>
              </div>

              <div className="abt-dossier-card" aria-label="Company highlights">
                <div className="abt-dossier-stat">
                  <span className="abt-dossier-val">50 States</span>
                  <span className="abt-dossier-lbl">U.S. Coverage</span>
                </div>
                <div className="abt-dossier-stat">
                  <span className="abt-dossier-val">2nd QA</span>
                  <span className="abt-dossier-lbl">Dual Review</span>
                </div>
                <div className="abt-dossier-stat">
                  <span className="abt-dossier-val">24–48h</span>
                  <span className="abt-dossier-lbl">Turnaround</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Editorial Story Spread: Outsourced Company + Why Contractors Come to Us */}
      <section className="abt-story-band">
        <div className="ab-container">
          <div className="abt-story-spread">
            <Reveal variant="fade-up" className="abt-story-left">
              <div className="ab-eyebrow-row">
                <span className="ab-pill-light">ALL 50 STATES</span>
              </div>
              <ScrollFillText as="h2">
                An outsourced construction estimating company
              </ScrollFillText>
              <p>
                We provide outsourced construction estimating for residential,
                commercial, industrial, and civil projects, working remotely
                with clients in all 50 states. Send us one set of plans when
                your own estimator is buried, or use us every week as your
                estimating department.
              </p>
              <p>
                Either way, you get a construction estimating team that turns
                drawings and specs into quantities and prices you can rely on,
                by the date you need them.
              </p>
            </Reveal>

            <Reveal variant="fade-up" delay={0.08} className="abt-story-right">
              <div className="ab-grid-bg" aria-hidden="true" />
              <div className="ab-eyebrow-row">
                <span className="ab-pill-dark">WHY CONTRACTORS SWITCH</span>
              </div>
              <TextReveal as="h2" variant="lines">
                Why contractors come to us
              </TextReveal>
              <p>
                Estimating decides whether a job makes money, and it usually
                gets done at night, after the crew has gone home. Plans arrive
                late. Addenda arrive later. Hiring a full-time estimator is a
                big commitment when your bid volume rises and falls through the
                year.
              </p>
              <p>
                So good jobs get passed over, or they get priced in a hurry.
                Both cost money. We take the measuring and pricing off your
                desk, so you can bid the work you want and spend your time on
                suppliers, subs, and clients.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03. What We Stand For — Sticky Left + Ruled Manifesto Ledger */}
      <section className="abt-stand-band">
        <div className="ab-container">
          <div className="abt-stand-layout">
            <div className="abt-stand-sticky">
              <div className="ab-eyebrow-row">
                <span className="ab-pill-light">OUR STANDARDS</span>
                <span className="ab-index-light">01 — 05</span>
              </div>
              <ScrollFillText as="h2" className="ab-h2-light">
                What we <span data-accent className="ab-accent">stand for</span>
              </ScrollFillText>
              <p className="abt-stand-note">
                Five rules every takeoff and cost estimate follows before it
                leaves our desk.
              </p>
            </div>

            <div className="abt-ledger">
              {PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.num} className="abt-ledger-row">
                    <span className="abt-ledger-num">{item.num}</span>
                    <span className="abt-ledger-icon" aria-hidden="true">
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <div className="abt-ledger-body">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 04. Interactive 5-Step Inspection Console + What We Won't Promise You */}
      <section className="ab-dark-band">
        <div className="ab-grid-bg" aria-hidden="true" />
        <div className="ab-container">
          <div className="ab-eyebrow-row">
            <span className="ab-pill-dark">QUALITY VERIFICATION</span>
            <span className="ab-index-dark">5-STEP CHECK</span>
          </div>
          <TextReveal as="h2" variant="lines" className="ab-h2-dark">
            How an estimate gets checked{" "}
            <span className="ab-accent">before you see it</span>
          </TextReveal>
          <p className="ab-sub-dark">
            Every project follows the same path, whether it&apos;s one trade or
            a full building.
          </p>

          <AboutCheckPipeline />

          <div className="abt-honesty-bar">
            <div>
              <span className="ab-pill-dark">STRAIGHT TALK</span>
              <TextReveal as="h2" variant="lines">
                What we won&apos;t promise you
              </TextReveal>
            </div>
            <div className="abt-honesty-copy">
              <p>
                You&apos;ll see estimating companies advertise a 95% win rate or
                100% accuracy. We don&apos;t. Nobody outside your office
                controls who else is bidding, what margin you carry, or what the
                owner decides.
              </p>
              <p>
                Here&apos;s what we can control: complete scope, quantities you
                can trace, pricing that fits your market, and a delivery date
                set with you up front. That&apos;s what you&apos;re paying for,
                and it&apos;s what we want to be judged on.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 05. What We Estimate + Construction Estimators Who Know the Trade */}
      <section className="ab-light-band">
        <div className="ab-container">
          <div className="ab-eyebrow-row">
            <span className="ab-pill-light">PROJECT SECTORS</span>
            <span className="ab-index-light">ALL CSI DIVISIONS</span>
          </div>
          <ScrollFillText as="h2" className="ab-h2-light">
            What we <span data-accent className="ab-accent">estimate</span>
          </ScrollFillText>

          <div className="abt-sector-strip">
            {SECTORS.map((sector) => {
              const Icon = sector.icon;
              return (
                <article key={sector.title} className="abt-sector-cell">
                  <div className="abt-sector-head">
                    <span className="ab-icon-light" aria-hidden="true">
                      <Icon size={19} strokeWidth={2} />
                    </span>
                    <span className="abt-sector-idx">{sector.num}</span>
                  </div>
                  <h3>{sector.title}</h3>
                  <p>{sector.description}</p>
                </article>
              );
            })}
          </div>

          <p className="abt-csi-strip">
            We cover every CSI division, from sitework to specialties. You can
            send us one trade or the whole project.
          </p>

          <Reveal variant="fade-up" className="abt-craft-split">
            <div className="abt-craft-photo img-zoom">
              <Image
                src="/images/about-site.jpg"
                alt="Commercial construction engineers reviewing building plans on site"
                width={800}
                height={600}
                quality={78}
                sizes="(max-width: 1024px) 92vw, 460px"
                className="ab-cover-img"
              />
              <div className="abt-craft-badge">
                <strong>TRADE MATCHING</strong> · MEP · STRUCTURAL · SITEWORK ·
                FINISHES
              </div>
            </div>

            <div className="abt-craft-copy">
              <div className="ab-eyebrow-row">
                <span className="ab-pill-light">TRADE SPECIALISTS</span>
              </div>
              <ScrollFillText as="h2">
                Construction estimators who know the trade
              </ScrollFillText>
              <p>
                Pricing ductwork is a different job from pricing drywall.
                That&apos;s why we match each project with construction
                estimators who have hands-on experience in that kind of work.
                MEP scopes go to people who specialize in those systems.
                Structural, sitework, and finish scopes go to people who know
                how that work is built.
              </p>
              <p>
                For a full building, the scopes are measured separately and then
                brought together in one estimate. The second reviewer looks at
                the places where trades meet, because that&apos;s where work
                tends to get missed.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 06. Why Outsourced Estimating Makes Sense + Who We Work With */}
      <section className="ab-dark-band">
        <div className="ab-grid-bg" aria-hidden="true" />
        <div className="ab-container abt-dossier-grid">
          <Reveal variant="fade-up" className="abt-dossier-col">
            <div className="ab-eyebrow-row">
              <span className="ab-pill-dark">THE ADVANTAGE</span>
            </div>
            <TextReveal as="h2" variant="lines">
              Why outsourced construction estimating makes sense
            </TextReveal>
            <ul className="abt-num-list">
              {OUTSOURCE_REASONS.map((item) => (
                <li key={item.num}>
                  <span className="abt-num-tag">{item.num}</span>
                  <span>
                    <strong>{item.lead}</strong> {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal variant="fade-up" delay={0.08} className="abt-dossier-col">
            <div className="ab-eyebrow-row">
              <span className="ab-pill-dark">CLIENTS</span>
            </div>
            <TextReveal as="h2" variant="lines">
              Who we work with
            </TextReveal>
            <ul className="abt-role-list">
              {WORK_WITH.map((item) => (
                <li key={item.lead}>
                  <span className="abt-role-dot" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>
                    <strong>{item.lead}</strong> {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 07. Two Ways to Work With Us */}
      <section className="ab-light-band">
        <div className="ab-container">
          <div className="ab-eyebrow-row">
            <span className="ab-pill-light">ENGAGEMENT OPTIONS</span>
            <span className="ab-index-light">FLEXIBLE PLANS</span>
          </div>
          <ScrollFillText as="h2" className="ab-h2-light">
            Two ways to{" "}
            <span data-accent className="ab-accent">work with us</span>
          </ScrollFillText>

          <div className="abt-ways-split">
            <article className="abt-way-panel">
              <div>
                <span className="abt-way-kicker">ON-DEMAND</span>
                <h3>Pay per project</h3>
                <p>
                  Send plans when you need help. You get a fixed price each
                  time, with no subscription and no minimums.
                </p>
              </div>
            </article>

            <article className="abt-way-panel is-dark">
              <div>
                <span className="abt-way-kicker">DEDICATED ESTIMATOR</span>
                <h3>Monthly plan</h3>
                <p>
                  If you bid often, a dedicated estimator handles an agreed
                  number of projects each month and gets to know how your
                  company works.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 08. How to Get Started (Same Pinned Interactive Workflow Graph as Homepage) */}
      <ProcessWorkflow
        id="how-to-get-started"
        eyebrow="GETTING STARTED"
        indexLabel="08 / HOW TO GET STARTED"
        heading="How to"
        accentText="get started"
        lead="Send your plans, approve a fixed quote, and receive audited numbers by the date you need them."
        ctaLabel="Get My Free Quote"
        ctaHref="/get-a-quote/"
        steps={START_STEPS}
        barLabels={["PLANS", "QUOTE", "DELIVERY"]}
        footnote="No long-term contract, and no obligation to accept the quote."
      />

      {/* 09. Questions About Working With Us */}
      <section className="ab-light-band is-ruled">
        <div className="ab-container ab-faq-grid">
          <div>
            <div className="ab-eyebrow-row">
              <span className="ab-pill-light">ABOUT FAQS</span>
            </div>
            <ScrollFillText as="h2" className="ab-h2-light">
              Questions about{" "}
              <span data-accent className="ab-accent">
                working with us
              </span>
            </ScrollFillText>
            <p className="ab-sub-light">
              Straight answers on how our estimating team works alongside your
              office.
            </p>
          </div>
          <AboutFaqAccordion items={ABOUT_FAQS} />
        </div>
      </section>

      {/* 10. Final CTA Banner */}
      <section className="ab-final-cta-section">
        <div className="ab-container">
          <div className="ab-final-cta-banner">
            <div className="ab-grid-bg" aria-hidden="true" />
            <div className="ab-hero-glow" aria-hidden="true" />

            <div className="ab-final-cta-inner">
              <div className="ab-final-cta-copy">
                <span className="ab-pill-dark">READY WHEN YOU ARE</span>
                <TextReveal as="h2" variant="lines">
                  Have plans on your desk right now?
                </TextReveal>
                <p>
                  Send them over. We&apos;ll review the scope and reply with a
                  fixed price and a delivery date. No obligation.
                </p>
              </div>

              <MagneticButton fill="dark">
                <Link className="ab-cta-primary" href="/get-a-quote/">
                  <span>Get My Free Quote</span>
                  <span className="ab-cta-circle" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={2.4} />
                  </span>
                </Link>
              </MagneticButton>
            </div>

            <nav className="ab-final-links" aria-label="Related service links">
              <Link href="/services/">Services (main page) ↗</Link>
              <Link href="/services/construction-bid-estimating-services/">
                Construction Bid Estimating ↗
              </Link>
              <Link href="/services/#quantity-material-takeoffs">
                Quantity &amp; Material Takeoffs ↗
              </Link>
            </nav>
          </div>
        </div>
      </section>

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Construction Estimating Company | About Good Estimating",
          url: `${business.url}/about/`,
          description:
            "Good Estimating is a construction estimating company for U.S. contractors and developers. See how we work and how every estimate is checked.",
          mainEntity: { "@id": `${business.url}/#organization` },
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: ABOUT_FAQS.map(([question, answer]) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: {
              "@type": "Answer",
              text: answer,
            },
          })),
        }}
      />
    </div>
  );
}
