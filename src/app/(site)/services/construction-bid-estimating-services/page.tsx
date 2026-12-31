import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  FileDiff,
  FileWarning,
  Mail,
  Phone,
} from "lucide-react";
import { Breadcrumbs, JsonLd } from "@/lib/seo";
import {
  MagneticButton,
  Reveal,
  ScrollFillText,
  TextReveal,
} from "@/components/animation";
import { AboutFaqAccordion } from "@/components/about-interactive";
import {
  ProcessWorkflow,
  type WorkflowStep,
} from "@/components/process-workflow";
import { ServicesQuoteForm } from "@/components/services-quote-form";
import { business } from "@/content/business";
import "../../about/about.css";
import "../services.css";
import "../service-detail.css";

export const metadata: Metadata = {
  title: "Construction Bid Estimating Services | Good Estimating",
  description:
    "Construction bid estimating services with labor, material, and equipment by CSI division. Reviewed by a second estimator before bid day. Free quote.",
  keywords: [
    "bid estimating services",
    "construction bid estimating services",
    "construction bid estimator",
    "outsource construction estimating services",
  ],
  alternates: {
    canonical: `${business.url}/services/construction-bid-estimating-services/`,
  },
  openGraph: {
    title: "Construction Bid Estimating Services | Good Estimating",
    description:
      "Construction bid estimating services with labor, material, and equipment by CSI division. Reviewed by a second estimator before bid day. Free quote.",
    url: `${business.url}/services/construction-bid-estimating-services/`,
    siteName: business.name,
    locale: "en_US",
    type: "website",
  },
};

const INCLUDES = [
  "Itemized quantities for every trade in your scope, organized by CSI division",
  "Labor, material, and equipment costs on separate lines",
  "General conditions, such as supervision, temporary facilities, and permits, when you want them included",
  "Alternates, allowances, and unit prices broken out the way the bid form asks for them",
  "A list of inclusions, exclusions, and assumptions you can use in your proposal",
] as const;

const EXCEL_COLUMNS = [
  {
    column: "CSI code and item",
    meaning: "Where the work sits in the bid, down to the task",
  },
  {
    column: "Quantity and unit",
    meaning: "The measured amount, tied to the marked-up plans",
  },
  {
    column: "Labor",
    meaning: "Hours or unit labor cost at the rate for your area",
  },
  {
    column: "Material",
    meaning: "Unit price and extended cost",
  },
  {
    column: "Equipment",
    meaning: "Rentals, cranes, lifts, and small tools, where they apply",
  },
  {
    column: "Notes",
    meaning: "Sheet references, allowances, and items to confirm",
  },
] as const;

const BID_RISKS = [
  {
    num: "01",
    title: "Scope that falls between trades",
    description:
      "Firestopping, backing, equipment pads, and final connections are easy to miss because each trade assumes someone else has them. We check scope coverage across divisions, not only within them.",
    icon: AlertTriangle,
  },
  {
    num: "02",
    title: "Work described only in the specs",
    description:
      "Testing, mockups, extra stock, and special finishes often never appear on a drawing. We read the specs before we price.",
    icon: FileWarning,
  },
  {
    num: "03",
    title: "Addenda that changed the numbers",
    description:
      "A late addendum can change a schedule, a detail, or a whole wall type. Send it as soon as you have it and we'll update the estimate.",
    icon: FileDiff,
  },
] as const;

const BID_WORKFLOW: readonly WorkflowStep[] = [
  {
    num: "01",
    tag: "STEP 01",
    title: "Upload plans, specs & bid form",
    description:
      "Upload your plans, specs, and bid form, and tell us when the bid is due.",
    metric: "PLANS · SPECS · BID FORM",
    percent: 20,
    icon: "upload",
    bars: [90, 32, 22, 16, 12],
  },
  {
    num: "02",
    tag: "STEP 02",
    title: "Fixed price & delivery date",
    description:
      "We review the documents and send a fixed price and delivery date. Nothing starts until you approve.",
    metric: "FIXED QUOTE · APPROVED DATE",
    percent: 40,
    icon: "review",
    bars: [94, 88, 38, 24, 18],
  },
  {
    num: "03",
    tag: "STEP 03",
    title: "CSI takeoff & local pricing",
    description:
      "Your estimator measures each trade, organizes it by CSI division, and prices it for the project location.",
    metric: "CSI DIVISIONS · LOCAL RATES",
    percent: 60,
    icon: "calc",
    bars: [96, 92, 90, 44, 28],
  },
  {
    num: "04",
    tag: "STEP 04",
    title: "Second-estimator review",
    description:
      "A second estimator checks quantities, scope coverage, and pricing.",
    metric: "2ND-ESTIMATOR QA CHECK",
    percent: 80,
    icon: "review",
    bars: [98, 95, 94, 92, 54],
  },
  {
    num: "05",
    tag: "STEP 05",
    title: "Bid-ready Excel & markups",
    description:
      "You get the Excel estimate, marked-up PDFs, and scope notes, with time to add your markup and submit.",
    metric: "EXCEL · PDF MARKUPS · SCOPE NOTES",
    percent: 100,
    icon: "deliver",
    bars: [100, 98, 98, 96, 100],
  },
];

const WHAT_TO_SEND = [
  "Drawings and specs (PDF, DWG, or DXF), plus every addendum so far",
  "The bid form and instructions to bidders",
  "Bid date and time",
  "Trades you self-perform and trades you're subbing out",
  "Wage basis: open shop, union, or prevailing wage",
  "Your own labor rates or supplier quotes, if you'd like us to use them",
] as const;

const BID_PROJECTS = [
  {
    num: "01",
    title: "Residential",
    description: "custom homes, townhomes, apartments, and additions",
  },
  {
    num: "02",
    title: "Commercial",
    description: "offices, retail, restaurants, hotels, and tenant improvements",
  },
  {
    num: "03",
    title: "Industrial",
    description: "warehouses, distribution centers, and manufacturing plants",
  },
  {
    num: "04",
    title: "Public work",
    description:
      "schools, government buildings, and site development with formal bid forms",
  },
] as const;

const COST_FACTORS = [
  "Project size and the number of drawing sheets",
  "How many trades you need priced",
  "How complete the drawings and specs are",
  "Alternates, unit prices, and special bid forms",
  "Your bid date, if it calls for rush delivery",
] as const;

const BID_FAQS = [
  [
    "Do you include overhead and profit?",
    "Only if you ask. By default we show direct costs and leave markup lines for you to fill in. If you give us your percentages, we'll apply them.",
  ],
  [
    "Can you match the owner's bid form or schedule of values?",
    "Yes. Send the form with your plans and we'll arrange the totals to match it, so you're not re-sorting numbers on bid day.",
  ],
  [
    "What happens if an addendum comes out after you deliver?",
    "Send it over. Minor changes are updated at no charge. If the addendum changes the scope in a major way, we'll quote the update before starting.",
  ],
  [
    "What does a construction bid estimator do?",
    "A construction bid estimator reads the bid documents, measures the work, prices labor, material, and equipment, and lists what's included. The goal is a number that covers the full scope and still leaves room for your margin.",
  ],
  [
    "Can I outsource construction estimating services for just one bid?",
    "Yes. There's no contract or minimum, so you can send a single project and see how we work. If you like the result, send the next one.",
  ],
  [
    "How close to the bid date can I send plans?",
    "Sooner is better, but tell us the deadline and we'll say whether we can meet it. Rush delivery carries an additional fee, quoted up front.",
  ],
] as const;

export default function ConstructionBidEstimatingPage() {
  return (
    <div className="services-page">
      {/* 01. Dark Split Hero with LIVE SCOPE Inspection Viewport */}
      <section className="sd-hero">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sd-hero-glow" aria-hidden="true" />

        <div className="sv2-wrap">
          <Breadcrumbs
            label="Construction Bid Estimating"
            path="/services/construction-bid-estimating-services/"
            parent={{ label: "Services", path: "/services/" }}
          />

          <div className="sd-hero-grid">
            <div>
              <div className="sv2-eyebrow">
                <span className="sv2-pill-dark">BID ESTIMATING</span>
              </div>

              <TextReveal
                as="h1"
                variant="lines"
                scroll={false}
                delay={0.1}
                className="sv2-hero-title"
              >
                Construction Bid{" "}
                <span className="sv2-accent">Estimating Services</span>
              </TextReveal>

              <p className="sv2-hero-lead">
                A good bid has two jobs: win the work, and still make money once
                you&apos;ve won it. Our construction bid estimating services
                turn your drawings, specs, and addenda into a complete estimate,
                so the number you submit covers the scope you&apos;ll have to
                build.
              </p>

              <div className="sv2-acts">
                <MagneticButton fill="dark">
                  <a className="sv2-btn" href="#quote">
                    <span>Get My Free Quote</span>
                    <span className="sv2-btn-circle" aria-hidden="true">
                      <ArrowUpRight size={17} strokeWidth={2.4} />
                    </span>
                  </a>
                </MagneticButton>

                <a className="sv2-more" href="#whats-included">
                  <span>See What&apos;s Included</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* LIVE SCOPE Interactive Inspection Panel */}
            <div className="sd-scope-frame">
              <div className="sd-scope-bar">
                <div className="sd-scope-left">
                  <span className="sd-live-dot" aria-hidden="true" />
                  <span className="sd-live-label">LIVE SCOPE</span>
                  <span className="sd-code-pill">ES-01</span>
                </div>
                <div className="sd-bars-ind" aria-hidden="true">
                  <span className="is-active" />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="sd-viewport">
                <Image
                  src="/images/service-02-cost.jpg"
                  alt="Construction bid estimate in Excel organized by CSI division"
                  width={900}
                  height={820}
                  priority
                  quality={80}
                  sizes="(max-width: 1024px) 92vw, 480px"
                  className="sd-viewport-img"
                />
                <div className="sd-viewport-grid" aria-hidden="true" />
                <div className="sd-scan-line" aria-hidden="true" />
                <span className="sd-bracket tl" aria-hidden="true" />
                <span className="sd-bracket tr" aria-hidden="true" />
                <span className="sd-bracket bl" aria-hidden="true" />
                <span className="sd-bracket br" aria-hidden="true" />

                <div
                  className="sd-hotspot"
                  style={{ top: "24%", left: "26%" }}
                  aria-hidden="true"
                >
                  <span className="sd-hs-pill">CSI Cost Spreadsheet</span>
                  <span className="sd-hs-stem" />
                  <span className="sd-hs-dot" />
                </div>

                <div
                  className="sd-hotspot is-right"
                  style={{ top: "54%", left: "14%" }}
                  aria-hidden="true"
                >
                  <span className="sd-hs-pill">Local Labor &amp; Material</span>
                  <span className="sd-hs-stem" />
                  <span className="sd-hs-dot" />
                </div>

                <div
                  className="sd-hotspot"
                  style={{ top: "73%", right: "12%" }}
                  aria-hidden="true"
                >
                  <span className="sd-hs-pill">2nd-Estimator QA</span>
                  <span className="sd-hs-stem" />
                  <span className="sd-hs-dot" />
                </div>

                <div className="sd-scope-caption">
                  <span className="sd-scope-num">01</span>
                  <span>Construction Bid Estimating</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. What our bid estimating services include */}
      <section id="whats-included" className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            What our bid estimating{" "}
            <span data-accent className="sv2-accent">
              services include
            </span>
          </ScrollFillText>

          <div className="sd-include-layout">
            <Reveal variant="fade-up">
              <ul className="sv2-ticks">
                {INCLUDES.map((item) => (
                  <li key={item}>
                    <span className="sv2-tick-dot" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal variant="fade-up" delay={0.08} className="sd-markup-card">
              <span className="sd-markup-kicker">DIRECT COST CLARITY</span>
              <p>
                You control the markup. We show direct costs clearly and leave
                overhead and profit for you to set, or apply the percentages you
                give us.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03. What a bid estimate looks like */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            What a bid estimate{" "}
            <span data-accent className="sv2-accent">
              looks like
            </span>
          </ScrollFillText>
          <p className="sd-lead-sub">
            Each line shows how the cost is built, so you can change a rate
            without redoing the estimate. These are the columns you&apos;ll see
            in the Excel file:
          </p>

          <Reveal variant="fade-up" className="sd-table-wrap">
            <table className="sd-excel-table">
              <thead>
                <tr>
                  <th scope="col">Column</th>
                  <th scope="col">What it tells you</th>
                </tr>
              </thead>
              <tbody>
                {EXCEL_COLUMNS.map((row) => (
                  <tr key={row.column}>
                    <th scope="row">{row.column}</th>
                    <td>{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* 04. Where bids usually go wrong */}
      <section className="sv2-sec is-dark">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap">
          <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
            Where bids usually{" "}
            <span className="sv2-accent">go wrong</span>
          </TextReveal>

          <Reveal variant="card" staggerChildren className="sd-wrong-grid">
            {BID_RISKS.map((risk) => {
              const Icon = risk.icon;
              return (
                <article key={risk.num} className="sd-wrong-card">
                  <div className="sd-wrong-top">
                    <span className="sd-wrong-num">{risk.num}</span>
                    <span className="sd-wrong-icon" aria-hidden="true">
                      <Icon size={18} strokeWidth={2} />
                    </span>
                  </div>
                  <h3>{risk.title}</h3>
                  <p>{risk.description}</p>
                </article>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* 05. How our bid estimating service works (Same Pinned GSAP Workflow Graph) */}
      <ProcessWorkflow
        id="how-bid-estimating-works"
        eyebrow="BID WORKFLOW"
        indexLabel="05 / STEP BY STEP"
        heading="How our bid estimating"
        accentText="service works"
        lead="Five clear steps from uploading your bid documents to receiving an audited estimate before bid day."
        ctaLabel="Get a Bid Estimate Quote"
        ctaHref="#quote"
        steps={BID_WORKFLOW}
        barLabels={["UPLOAD", "QUOTE", "MEASURE", "QA CHECK", "DELIVER"]}
      />

      {/* 06. What to send for a bid estimate */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            What to send for a{" "}
            <span data-accent className="sv2-accent">
              bid estimate
            </span>
          </ScrollFillText>

          <Reveal variant="fade-up">
            <ul className="sd-send-grid">
              {WHAT_TO_SEND.map((item) => (
                <li key={item}>
                  <span className="sv2-tick-dot" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 07. Projects we price for bid */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Projects we price{" "}
            <span data-accent className="sv2-accent">
              for bid
            </span>
          </ScrollFillText>

          <Reveal variant="card" staggerChildren className="sv2-cols">
            {BID_PROJECTS.map((project) => (
              <div key={project.title} className="sv2-col">
                <span className="sv2-col-num">{project.num}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 08. Who uses our bid estimating services + What affects the cost */}
      <section className="sv2-sec">
        <div className="sv2-wrap sv2-split is-even">
          <Reveal variant="fade-up">
            <ScrollFillText as="h2" className="sv2-h2">
              Who uses our bid{" "}
              <span data-accent className="sv2-accent">
                estimating services
              </span>
            </ScrollFillText>
            <p className="sd-who-copy">
              General contractors use this service for full bids and for
              overflow when several jobs are due in the same week.
              Subcontractors use it for a priced version of their own scope. If
              you already have your own pricing, our{" "}
              <Link
                className="sd-inline-link"
                href="/services/#quantity-material-takeoffs"
              >
                quantity takeoff services
              </Link>{" "}
              may be all you need.
            </p>
          </Reveal>

          <Reveal variant="fade-up" delay={0.08} className="sv2-cost-panel">
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              What affects the cost of a{" "}
              <span className="sv2-accent">bid estimate</span>
            </TextReveal>
            <p>
              Every quote is fixed, and these are the things we look at when we
              set it:
            </p>
            <ul className="sd-dark-ticks">
              {COST_FACTORS.map((factor) => (
                <li key={factor}>
                  <span className="sd-dark-tick-dot" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 09. Bid estimating FAQs */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap sv2-split is-faq">
          <div className="sv2-stick">
            <ScrollFillText as="h2" className="sv2-h2">
              Bid estimating{" "}
              <span data-accent className="sv2-accent">
                FAQs
              </span>
            </ScrollFillText>
          </div>
          <AboutFaqAccordion items={BID_FAQS} />
        </div>
      </section>

      {/* 10. Got a bid date? Send us the plans. (#quote) */}
      <section id="quote" className="sv2-sec is-dark sv2-quote-sec">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap sv2-split">
          <div>
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              Got a bid date?{" "}
              <span className="sv2-accent">Send us the plans.</span>
            </TextReveal>
            <p className="sv2-dark-copy">
              We&apos;ll confirm the scope, the price, and whether we can meet
              your deadline before you commit.
            </p>

            <div className="sv2-reach">
              <a href="tel:+17278702818">
                <Phone size={15} strokeWidth={2.2} aria-hidden="true" />
                <span>{business.phone}</span>
              </a>
              <a href={`mailto:${business.email}`}>
                <Mail size={15} strokeWidth={2.2} aria-hidden="true" />
                <span>{business.email}</span>
              </a>
            </div>

            <nav className="sv2-reach-links" aria-label="Related services">
              <Link href="/services/#quantity-material-takeoffs">
                Quantity &amp; Material Takeoffs ↗
              </Link>
              <Link href="/services/#bid-management-support">
                Bid Management Support ↗
              </Link>
              <Link href="/services/#mep-estimating">MEP Estimating ↗</Link>
            </nav>
          </div>

          <ServicesQuoteForm
            defaultService="Construction Bid Estimating"
            submitLabel="Get a Bid Estimate Quote"
          />
        </div>
      </section>

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Construction Bid Estimating Services",
          serviceType: "Construction Bid Estimating",
          provider: { "@id": `${business.url}/#organization` },
          areaServed: { "@type": "Country", name: "United States" },
          url: `${business.url}/services/construction-bid-estimating-services/`,
          description:
            "Construction bid estimating services with labor, material, and equipment by CSI division. Reviewed by a second estimator before bid day.",
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: BID_FAQS.map(([question, answer]) => ({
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
