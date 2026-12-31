import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Mail, Phone } from "lucide-react";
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
import "../about/about.css";
import "./services.css";
import "./service-detail.css";

export const metadata: Metadata = {
  title: "Construction Takeoff Services & Estimates | Good Estimating",
  description:
    "Construction takeoff services and estimates for U.S. contractors: bid estimates, quantity takeoffs, budgets, and every CSI trade. Get a free, fixed quote.",
  keywords: [
    "construction takeoff services",
    "construction takeoff services across the USA",
    "construction takeoff and estimating",
    "CSI division",
  ],
  alternates: {
    canonical: `${business.url}/services/`,
  },
  openGraph: {
    title: "Construction Takeoff Services & Estimates | Good Estimating",
    description:
      "Construction takeoff services and estimates for U.S. contractors: bid estimates, quantity takeoffs, budgets, and every CSI trade. Get a free, fixed quote.",
    url: `${business.url}/services/`,
    siteName: business.name,
    locale: "en_US",
    type: "website",
  },
};

const SITUATION_ROWS = [
  {
    situation: "I'm bidding a job and need a complete, priced estimate",
    startHere: "Construction Bid Estimating",
    href: "#construction-bid-estimating",
  },
  {
    situation: "I have my own pricing and only need quantities",
    startHere: "Quantity & Material Takeoffs",
    href: "#quantity-material-takeoffs",
  },
  {
    situation: "I need a budget, or want to compare design options",
    startHere: "Construction Cost Estimating",
    href: "#construction-cost-estimating",
  },
  {
    situation: "My drawings are early or incomplete",
    startHere: "Preliminary & Conceptual Estimates",
    href: "#preliminary-conceptual-estimates",
  },
  {
    situation: "I have sub quotes coming in and need them compared",
    startHere: "Bid Management Support",
    href: "#bid-management-support",
  },
  {
    situation: "I need mechanical, electrical, and plumbing priced together",
    startHere: "MEP Estimating",
    href: "#mep-estimating",
  },
  {
    situation: "I only need my own trade",
    startHere: "Trades page",
    href: "/#trades",
  },
] as const;

const ESTIMATING_SERVICES = [
  {
    id: "construction-bid-estimating",
    title: "Construction Bid Estimating",
    description:
      "A complete estimate built from your drawings, specs, and addenda, with labor, material, and equipment by CSI division.",
    image: "/images/service-04-bid.jpg",
    alt: "Bid binder and tablet on a desk",
    href: "/services/construction-bid-estimating-services/",
  },
  {
    id: "quantity-material-takeoffs",
    title: "Quantity & Material Takeoffs",
    description:
      "Measured quantities in Excel with marked-up plans, ready for your own pricing, purchasing, or sub comparisons.",
    image: "/images/service-01-takeoffs.jpg",
    alt: "Floor plans marked up in color with a scale ruler",
    href: "#quote",
  },
  {
    id: "construction-cost-estimating",
    title: "Construction Cost Estimating",
    description:
      "Budgets that follow your design from first drawings to construction documents, with options priced side by side.",
    image: "/images/service-02-cost.jpg",
    alt: "Cost spreadsheet on a monitor beside a calculator",
    href: "#quote",
  },
  {
    id: "preliminary-conceptual-estimates",
    title: "Preliminary & Conceptual Estimates",
    description:
      "An early budget from sketches or schematic plans, with every assumption written down.",
    image: "/images/service-05-budget.jpg",
    alt: "Schematic floor plans next to a laptop",
    href: "#quote",
  },
  {
    id: "bid-management-support",
    title: "Bid Management Support",
    description:
      "Sub quotes leveled, scope gaps found, and bid documents organized before the deadline.",
    image: "/images/service-06-support.jpg",
    alt: "Two estimators comparing quotes on screen",
    href: "#quote",
  },
  {
    id: "mep-estimating",
    title: "MEP Estimating",
    description:
      "Mechanical, electrical, plumbing, and fire protection priced as one coordinated package or by system.",
    image: "/images/service-03-labor.jpg",
    alt: "Installers on a lift working overhead",
    href: "/mechanical-estimating-services/",
  },
] as const;

const TRADE_MOSAIC_SVGS = [
  "/images/trades/trade-01-sitework.svg",
  "/images/trades/trade-02-concrete.svg",
  "/images/trades/trade-03-masonry.svg",
  "/images/trades/trade-04-metals.svg",
  "/images/trades/trade-05-wood.svg",
  "/images/trades/trade-06-roofing.svg",
  "/images/trades/trade-07-glazing.svg",
  "/images/trades/trade-08-drywall.svg",
  "/images/trades/trade-09-fire.svg",
  "/images/trades/trade-10-plumbing.svg",
  "/images/trades/trade-11-hvac.svg",
  "/images/trades/trade-12-electrical.svg",
] as const;

const HOW_IT_WORKS: readonly WorkflowStep[] = [
  {
    num: "01",
    tag: "STEP 01",
    title: "Send your documents",
    description: "Upload drawings, specs, and addenda, or share a link.",
    metric: "PDF · DWG · DXF · ADDENDA",
    percent: 25,
    icon: "upload",
    bars: [90, 42, 24, 18],
  },
  {
    num: "02",
    tag: "STEP 02",
    title: "Approve a fixed quote",
    description: "We review the scope and confirm the price and delivery date.",
    metric: "FIXED PRICE · DELIVERY DATE",
    percent: 50,
    icon: "review",
    bars: [92, 86, 44, 26],
  },
  {
    num: "03",
    tag: "STEP 03",
    title: "We measure and price",
    description:
      "Quantities are organized by CSI division and priced for your location.",
    metric: "CSI DIVISIONS · LOCAL RATES",
    percent: 75,
    icon: "calc",
    bars: [95, 88, 92, 54],
  },
  {
    num: "04",
    tag: "STEP 04",
    title: "We review and deliver",
    description:
      "A second estimator checks the work, then you get Excel files and marked-up PDFs.",
    metric: "2ND QA REVIEW · EXCEL + PDF",
    percent: 100,
    icon: "deliver",
    bars: [100, 96, 98, 100],
  },
];

const PROJECTS = [
  {
    num: "01",
    title: "Residential",
    description:
      "Single-family and custom homes, townhomes, multifamily buildings, renovations, and additions.",
  },
  {
    num: "02",
    title: "Commercial",
    description:
      "Offices, retail, restaurants, hotels, mixed-use buildings, medical offices, and tenant improvements.",
  },
  {
    num: "03",
    title: "Industrial and logistics",
    description:
      "Warehouses, distribution centers, cold storage, manufacturing plants, and data centers.",
  },
  {
    num: "04",
    title: "Civil and institutional",
    description:
      "Roads, site development, schools, hospitals, government buildings, and parking structures.",
  },
] as const;

const GUARANTEES = [
  "A fixed price, agreed before work starts",
  "A second estimator's review before delivery",
  "Editable Excel files and color-coded PDF markups",
  "Pricing for your project location, not a national average",
  "Free updates for minor plan changes",
  "Your documents kept private, with an NDA on request",
] as const;

const SERVICES_FAQS = [
  [
    "I'm not sure which service I need. What should I do?",
    "Send your plans and tell us what you're trying to decide or submit. We'll recommend the right scope and quote it. You don't have to pick a service first.",
  ],
  [
    "Can I combine trades in one order?",
    "Yes. You can send any mix, such as concrete, masonry, and steel for a shell package. We quote it as one fixed price.",
  ],
  [
    "Can I start with a takeoff and add pricing later?",
    "Yes. Because the quantities are already organized by CSI division, we can add labor, material, and equipment pricing to the same file when you're ready.",
  ],
  [
    "Can I order just one trade?",
    "Yes. Any service can be ordered for a single trade, with quantities only or with labor, material, and equipment pricing. The Trades page shows what each one covers.",
  ],
  [
    "Do you offer construction takeoff services across the USA?",
    "Yes. We work remotely with contractors in all 50 states. Send your plans from anywhere, and we'll price the work for the project's location.",
  ],
] as const;

export default function ServicesPage() {
  return (
    <div className="services-page">
      {/* 01. Dark Split Hero with LIVE SCOPE Inspection Viewport (matching all pages) */}
      <section className="sd-hero">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sd-hero-glow" aria-hidden="true" />

        <div className="sv2-wrap">
          <Breadcrumbs label="Services" path="/services/" />

          <div className="sd-hero-grid">
            <div>
              <div className="sv2-eyebrow">
                <span className="sv2-pill-dark">SERVICES</span>
              </div>

              <TextReveal
                as="h1"
                variant="lines"
                scroll={false}
                delay={0.1}
                className="sv2-hero-title"
              >
                Construction Takeoff Services &amp; Estimating{" "}
                <span className="sv2-accent">for Every Trade</span>
              </TextReveal>

              <p className="sv2-hero-lead">
                Our construction takeoff services and estimates cover every
                stage of a project and every CSI trade. Need one trade counted,
                a full building priced, or a budget before the drawings are
                done? Start with the situation that sounds like yours, or go
                straight to your trade.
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

                <Link className="sv2-more" href="/#deliverables">
                  <span>See What&apos;s Included</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="ab-hero-photo-frame">
              <div className="ab-hero-photo-inner img-zoom">
                <Image
                  src="/images/service-01-takeoffs.jpg"
                  alt="Construction drawings with color-coded takeoff markups by trade"
                  width={900}
                  height={820}
                  priority
                  quality={80}
                  sizes="(max-width: 1024px) 92vw, 460px"
                  className="ab-cover-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Which service do you need? (Situation Finder) */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Which service do{" "}
            <span data-accent className="sv2-accent">
              you need?
            </span>
          </ScrollFillText>

          <div className="sv2-finder-head" aria-hidden="true">
            <span>Your situation</span>
            <span>Start here</span>
            <span />
          </div>

          <Reveal variant="fade-up" staggerChildren>
            <ul className="sv2-finder">
              {SITUATION_ROWS.map((row) => (
                <li key={row.startHere}>
                  <Link href={row.href}>
                    <span className="sv2-finder-sit">{row.situation}</span>
                    <b className="sv2-finder-start">{row.startHere}</b>
                    <span className="sv2-go" aria-hidden="true">
                      <ArrowUpRight size={15} strokeWidth={2.2} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 03. Estimating services (6 Photo Cards on White) */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Estimating{" "}
            <span data-accent className="sv2-accent">
              services
            </span>
          </ScrollFillText>

          <Reveal variant="card" staggerChildren className="sv2-cards">
            {ESTIMATING_SERVICES.map((svc) => (
              <Link
                key={svc.id}
                id={svc.id}
                href={svc.href}
                className="sv2-card"
              >
                <div className="sv2-card-media img-zoom">
                  <Image
                    src={svc.image}
                    alt={svc.alt}
                    width={800}
                    height={500}
                    quality={75}
                    sizes="(max-width: 720px) 92vw, (max-width: 1024px) 46vw, 380px"
                    className="sv2-card-img"
                  />
                </div>
                <div className="sv2-card-body">
                  <div className="sv2-card-top">
                    <h3>{svc.title}</h3>
                    <span className="sv2-go" aria-hidden="true">
                      <ArrowUpRight size={15} strokeWidth={2.2} />
                    </span>
                  </div>
                  <p>{svc.description}</p>
                </div>
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 04. Need only one trade? (Dark Split + 12-Trade CAD SVG Mosaic) */}
      <section id="trades-by-csi" className="sv2-sec is-dark">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap sv2-split">
          <div>
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              Need only{" "}
              <span className="sv2-accent">one trade?</span>
            </TextReveal>
            <p className="sv2-dark-copy">
              Every service above can be ordered for a single trade. We cover 12
              trades, from sitework and concrete to HVAC and electrical, and
              each one has its own page with what we count and how we measure
              it.
            </p>
            <div className="sv2-acts">
              <MagneticButton fill="dark">
                <Link className="sv2-btn" href="/#trades">
                  <span>See All 12 Trades</span>
                  <span className="sv2-btn-circle" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={2.4} />
                  </span>
                </Link>
              </MagneticButton>
            </div>
          </div>

          <div className="sv2-mosaic" aria-hidden="true">
            {TRADE_MOSAIC_SVGS.map((src) => (
              <div key={src} className="sv2-mosaic-tile">
                <Image
                  src={src}
                  alt=""
                  width={260}
                  height={160}
                  unoptimized
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05. How it works (Same Pinned Interactive GSAP Workflow Graph as Homepage) */}
      <ProcessWorkflow
        id="how-it-works"
        eyebrow="WORKFLOW"
        indexLabel="05 / HOW IT WORKS"
        heading="How it"
        accentText="works"
        lead="Four clear steps from sending your documents to receiving audited Excel files and marked-up PDFs."
        ctaLabel="Get My Free Quote"
        ctaHref="#quote"
        steps={HOW_IT_WORKS}
        barLabels={["DOCUMENTS", "QUOTE", "TAKEOFF", "DELIVER"]}
        footnote="Most estimates are delivered in 24 to 48 hours."
      />

      {/* 06. Projects we estimate (White Band — 4-Column Hairline Strip) */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Projects we{" "}
            <span data-accent className="sv2-accent">
              estimate
            </span>
          </ScrollFillText>

          <Reveal variant="card" staggerChildren className="sv2-cols">
            {PROJECTS.map((project) => (
              <div key={project.title} className="sv2-col">
                <span className="sv2-col-num">{project.num}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 07. What's the same on every service + What it costs */}
      <section className="sv2-sec">
        <div className="sv2-wrap sv2-split is-even">
          <Reveal variant="fade-up">
            <ScrollFillText as="h2" className="sv2-h2">
              What&apos;s the same on{" "}
              <span data-accent className="sv2-accent">
                every service
              </span>
            </ScrollFillText>
            <ul className="sv2-ticks">
              {GUARANTEES.map((item) => (
                <li key={item}>
                  <span className="sv2-tick-dot" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal variant="fade-up" delay={0.08} className="sv2-cost-panel">
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              What it <span className="sv2-accent">costs</span>
            </TextReveal>
            <p>
              You can pay per project or choose a monthly plan. Either way,
              there&apos;s no long-term contract. The price of a single project
              depends on its size, the number of trades, how complete the
              drawings are, and how soon you need it. We quote it after
              we&apos;ve seen your documents, and the quote is free.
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
            </div>
          </Reveal>
        </div>
      </section>

      {/* 08. Construction takeoff and estimating FAQs */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap sv2-split is-faq">
          <div className="sv2-stick">
            <ScrollFillText as="h2" className="sv2-h2">
              Construction takeoff and{" "}
              <span data-accent className="sv2-accent">
                estimating FAQs
              </span>
            </ScrollFillText>
          </div>

          <AboutFaqAccordion items={SERVICES_FAQS} />
        </div>
      </section>

      {/* 09. Tell us what you're pricing (Dark Split Quote Form) */}
      <section id="quote" className="sv2-sec is-dark sv2-quote-sec">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap sv2-split">
          <div>
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              Tell us what{" "}
              <span className="sv2-accent">you&apos;re pricing</span>
            </TextReveal>
            <p className="sv2-dark-copy">
              Upload your drawings and we&apos;ll reply with a fixed price and
              delivery date.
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

            <nav className="sv2-reach-links" aria-label="Related pages">
              <Link href="/#trades">Trades (main page) ↗</Link>
              <Link href="/about/">About Us ↗</Link>
            </nav>
          </div>

          <ServicesQuoteForm />
        </div>
      </section>

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Construction Takeoff Services & Estimates",
          serviceType: "Construction Estimating and Quantity Takeoffs",
          provider: { "@id": `${business.url}/#organization` },
          areaServed: { "@type": "Country", name: "United States" },
          url: `${business.url}/services/`,
          description:
            "Construction takeoff services and estimates for U.S. contractors: bid estimates, quantity takeoffs, budgets, and every CSI trade.",
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: SERVICES_FAQS.map(([question, answer]) => ({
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
