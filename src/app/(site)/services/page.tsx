import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building,
  Calculator,
  Check,
  ClipboardCheck,
  Compass,
  Factory,
  FileSpreadsheet,
  Home,
  Landmark,
  Layers,
  Ruler,
  Wrench,
} from "lucide-react";
import { Breadcrumbs, JsonLd } from "@/lib/seo";
import {
  MagneticButton,
  Reveal,
  ScrollFillText,
} from "@/components/animation";
import { AboutFaqAccordion } from "@/components/about-interactive";
import {
  HowItWorksBand,
  type HowItWorksItem,
} from "@/components/how-it-works-band";
import { business } from "@/content/business";
import "../about/about.css";
import "./services.css";

export const metadata: Metadata = {
  title: "Construction Takeoff Services by Trade | Good Estimating",
  description:
    "Construction takeoff services and estimates for U.S. contractors: bid estimates, quantity takeoffs, budgets, and every CSI trade. Get a free, fixed quote.",
  keywords: [
    "construction takeoff services",
    "estimating services by trade",
    "construction takeoff services across the USA",
    "CSI division",
  ],
  alternates: {
    canonical: `${business.url}/services/`,
  },
  openGraph: {
    title: "Construction Takeoff Services by Trade | Good Estimating",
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
    target: "Construction Bid Estimating",
    href: "#construction-bid-estimating",
  },
  {
    situation: "I have my own pricing and only need quantities",
    target: "Quantity & Material Takeoffs",
    href: "#quantity-material-takeoffs",
  },
  {
    situation: "I need a budget, or want to compare design options",
    target: "Construction Cost Estimating",
    href: "#construction-cost-estimating",
  },
  {
    situation: "My drawings are early or incomplete",
    target: "Preliminary & Conceptual Estimates",
    href: "#preliminary-conceptual-estimates",
  },
  {
    situation: "I have sub quotes coming in and need them compared",
    target: "Bid Management Support",
    href: "#bid-management-support",
  },
  {
    situation: "I need mechanical, electrical, and plumbing priced together",
    target: "MEP Estimating",
    href: "#mep-estimating",
  },
  {
    situation: "I only need my own trade",
    target: "Choose from the 12 trades below",
    href: "#trades-by-csi",
  },
] as const;

const ESTIMATING_SERVICES = [
  {
    id: "construction-bid-estimating",
    num: "01",
    title: "Construction Bid Estimating",
    description:
      "A complete estimate built from your drawings, specs, and addenda, with labor, material, and equipment by CSI division.",
    icon: FileSpreadsheet,
  },
  {
    id: "quantity-material-takeoffs",
    num: "02",
    title: "Quantity & Material Takeoffs",
    description:
      "Measured quantities in Excel with marked-up plans, ready for your own pricing, purchasing, or sub comparisons.",
    icon: Ruler,
  },
  {
    id: "construction-cost-estimating",
    num: "03",
    title: "Construction Cost Estimating",
    description:
      "Budgets that follow your design from first drawings to construction documents, with options priced side by side.",
    icon: Calculator,
  },
  {
    id: "preliminary-conceptual-estimates",
    num: "04",
    title: "Preliminary & Conceptual Estimates",
    description:
      "An early budget from sketches or schematic plans, with every assumption written down.",
    icon: Compass,
  },
  {
    id: "bid-management-support",
    num: "05",
    title: "Bid Management Support",
    description:
      "Sub quotes leveled, scope gaps found, and bid documents organized before the deadline.",
    icon: ClipboardCheck,
  },
  {
    id: "mep-estimating",
    num: "06",
    title: "MEP Estimating",
    description:
      "Mechanical, electrical, plumbing, and fire protection priced as one coordinated package or by system.",
    icon: Wrench,
  },
] as const;

const TRADES_BY_CSI = [
  {
    division: "Div 31–33",
    name: "Sitework & Earthwork",
    text: "Cut and fill, grading, paving, storm, sewer, and water.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-01-sitework.svg",
  },
  {
    division: "Div 03",
    name: "Concrete",
    text: "Footings, slabs, walls, columns, formwork, and rebar.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-02-concrete.svg",
  },
  {
    division: "Div 04",
    name: "Masonry",
    text: "Block, brick, stone, grout, and reinforcement.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-03-masonry.svg",
  },
  {
    division: "Div 05",
    name: "Metals",
    text: "Structural steel, joists, deck, stairs, and railings.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-04-metals.svg",
  },
  {
    division: "Div 06",
    name: "Wood, Framing & Millwork",
    text: "Lumber lists, sheathing, trusses, trim, and casework.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-05-wood.svg",
  },
  {
    division: "Div 07",
    name: "Roofing, Insulation & Waterproofing",
    text: "Roof systems, insulation, siding, sealants, and fireproofing.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-06-roofing.svg",
  },
  {
    division: "Div 08",
    name: "Doors, Windows & Glazing",
    text: "Doors, frames, hardware, storefront, and curtain wall.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-07-glazing.svg",
  },
  {
    division: "Div 09",
    name: "Drywall & Finishes",
    text: "Board, studs, ceilings, flooring, tile, and paint.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-08-drywall.svg",
  },
  {
    division: "Div 21",
    name: "Fire Sprinklers",
    text: "Heads, piping, risers, standpipes, and fire pumps.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-09-fire.svg",
  },
  {
    division: "Div 22",
    name: "Plumbing",
    text: "Fixtures, water, waste and vent, storm, and water heaters.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-10-plumbing.svg",
  },
  {
    division: "Div 23",
    name: "HVAC & Mechanical",
    text: "Equipment, ductwork, hydronic piping, and controls.",
    href: "/mechanical-estimating-services/",
    image: "/images/trades/trade-11-hvac.svg",
  },
  {
    division: "Div 26–28",
    name: "Electrical & Low Voltage",
    text: "Power, lighting, data, fire alarm, and security.",
    href: "/get-a-quote/",
    image: "/images/trades/trade-12-electrical.svg",
  },
] as const;

const HOW_IT_WORKS: readonly HowItWorksItem[] = [
  {
    icon: "upload",
    title: "Send your documents",
    description: "Upload drawings, specs, and addenda, or share a link.",
  },
  {
    icon: "quote",
    title: "Approve a fixed quote",
    description: "We review the scope and confirm the price and delivery date.",
  },
  {
    icon: "measure",
    title: "We measure and price",
    description:
      "Quantities are organized by CSI division and priced for your location.",
  },
  {
    icon: "deliver",
    title: "We review and deliver",
    description:
      "A second estimator checks the work, then you get Excel files and marked-up PDFs.",
  },
];

const PROJECTS = [
  {
    title: "Residential",
    description:
      "Single-family and custom homes, townhomes, multifamily buildings, renovations, and additions.",
    icon: Home,
  },
  {
    title: "Commercial",
    description:
      "Offices, retail, restaurants, hotels, mixed-use buildings, medical offices, and tenant improvements.",
    icon: Building,
  },
  {
    title: "Industrial and logistics",
    description:
      "Warehouses, distribution centers, cold storage, manufacturing plants, and data centers.",
    icon: Factory,
  },
  {
    title: "Civil and institutional",
    description:
      "Roads, site development, schools, hospitals, government buildings, and parking structures.",
    icon: Landmark,
  },
] as const;

const SERVICE_GUARANTEES = [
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
    "Do you offer estimating services by trade?",
    "Yes. Each of the 12 trades above has its own scope. You can order any of them alone, with quantities only or with labor, material, and equipment pricing.",
  ],
  [
    "Do you offer construction takeoff services across the USA?",
    "Yes. We work remotely with contractors in all 50 states. Send your plans from anywhere, and we'll price the work for the project's location.",
  ],
] as const;

export default function ServicesPage() {
  return (
    <div className="services-page">
      {/* 01. Dark Architectural Hero */}
      <section className="sv-hero">
        <div className="sv-grid-bg" aria-hidden="true" />
        <div className="sv-hero-glow" aria-hidden="true" />

        <div className="sv-container">
          <Breadcrumbs label="Services" path="/services/" />

          <div className="sv-hero-grid">
            <div>
              <div className="sv-eyebrow-row">
                <span className="sv-pill-dark">SERVICES</span>
                <span className="sv-index-dark">
                  ALL 50 STATES · CSI DIV 01–48
                </span>
              </div>

              <h1 className="sv-hero-title">
                Construction Takeoff Services &amp;{" "}
                <span className="sv-accent">Estimating for Every Trade</span>
              </h1>

              <p className="sv-hero-lead">
                Our construction takeoff services and estimates cover every
                stage of a project and every CSI trade. Need one trade counted,
                a full building priced, or a budget before the drawings are
                done? Start with the situation that sounds like yours, or go
                straight to your trade.
              </p>

              <div className="sv-hero-actions">
                <MagneticButton fill="dark">
                  <Link className="sv-cta-primary" href="/get-a-quote/">
                    <span>Get My Free Quote</span>
                    <span className="sv-cta-circle" aria-hidden="true">
                      <ArrowUpRight size={17} strokeWidth={2.4} />
                    </span>
                  </Link>
                </MagneticButton>

                <Link className="sv-cta-secondary" href="/#deliverables">
                  <span>See What&apos;s Included</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="sv-hero-frame">
              <div className="sv-hero-photo img-zoom">
                <Image
                  src="/images/service-01-takeoffs.jpg"
                  alt="Construction drawings with color-coded takeoff markups by trade"
                  width={900}
                  height={1125}
                  priority
                  quality={78}
                  sizes="(max-width: 1024px) 92vw, 430px"
                  className="sv-cover-img"
                />
                <div className="sv-photo-hud">
                  <span>12 CSI TRADES</span>
                  <span>24–48 HRS TURNAROUND</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. Which service do you need? (Situation Router) */}
      <section className="sv-light-band">
        <div className="sv-container">
          <div className="sv-eyebrow-row">
            <span className="sv-pill-light">SERVICE FINDER</span>
            <span className="sv-index-light">02 / START HERE</span>
          </div>
          <ScrollFillText as="h2" className="sv-h2-light">
            Which service{" "}
            <span data-accent className="sv-accent">
              do you need?
            </span>
          </ScrollFillText>

          <Reveal variant="fade-up" className="sv-router-card">
            <div className="sv-router-table-wrap">
              <table className="sv-router-table">
                <thead>
                  <tr>
                    <th scope="col">Your situation</th>
                    <th scope="col">Start here</th>
                  </tr>
                </thead>
                <tbody>
                  {SITUATION_ROWS.map((row) => (
                    <tr key={row.situation}>
                      <td>{row.situation}</td>
                      <td>
                        <a className="sv-router-link" href={row.href}>
                          <span>{row.target}</span>
                          <ArrowRight size={15} strokeWidth={2.3} aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03. Estimating services (6 Core Service Cards) */}
      <section id="estimating-services" className="sv-light-band is-ruled">
        <div className="sv-container">
          <div className="sv-eyebrow-row">
            <span className="sv-pill-light">CORE CAPABILITIES</span>
            <span className="sv-index-light">03 / 6 SERVICES</span>
          </div>
          <ScrollFillText as="h2" className="sv-h2-light">
            Estimating <span data-accent className="sv-accent">services</span>
          </ScrollFillText>

          <Reveal variant="card" staggerChildren className="sv-services-grid">
            {ESTIMATING_SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <article
                  key={svc.id}
                  id={svc.id}
                  className="sv-service-card"
                >
                  <div className="sv-card-top">
                    <span className="sv-icon-box" aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="sv-card-num">{svc.num}</span>
                  </div>
                  <h3>{svc.title}</h3>
                  <p>{svc.description}</p>
                  <Link className="sv-card-link" href="/get-a-quote/">
                    <span>Get a Quote</span>
                    <ArrowUpRight size={14} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* 04. Construction takeoff services by trade (12 CSI Trades) */}
      <section id="trades-by-csi" className="sv-dark-band">
        <div className="sv-grid-bg" aria-hidden="true" />
        <div className="sv-container">
          <div className="sv-eyebrow-row">
            <span className="sv-pill-dark">CSI MASTERFORMAT</span>
            <span className="sv-index-dark">04 / 12 TRADES</span>
          </div>
          <h2 className="sv-h2-dark">
            Construction takeoff services{" "}
            <span className="sv-accent">by trade</span>
          </h2>
          <p className="sv-sub-dark">
            Every trade estimate follows CSI MasterFormat divisions, so it fits
            into your bid without rework.
          </p>

          <Reveal variant="card" staggerChildren className="sv-trades-grid">
            {TRADES_BY_CSI.map((trade) => (
              <Link
                key={trade.name}
                href={trade.href}
                className="sv-trade-card"
              >
                <div className="sv-trade-media img-zoom">
                  <Image
                    src={trade.image}
                    alt={`${trade.name} construction takeoff schematic`}
                    width={840}
                    height={240}
                    unoptimized
                    loading="lazy"
                    className="sv-cover-img"
                  />
                </div>
                <div className="sv-trade-body">
                  <div className="sv-trade-top">
                    <span className="sv-trade-div">{trade.division}</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={2.2}
                      className="sv-trade-arrow"
                      aria-hidden="true"
                    />
                  </div>
                  <h3>{trade.name}</h3>
                  <p>{trade.text}</p>
                </div>
              </Link>
            ))}
          </Reveal>

          <p className="sv-trades-note">
            <Layers
              size={14}
              style={{ display: "inline", verticalAlign: "-2px", marginRight: 8 }}
              aria-hidden="true"
            />
            We also price specialties, equipment, furnishings, and conveying
            systems (Divisions 10–14).
          </p>
        </div>
      </section>

      {/* 05. How it works (Editorial 2x2 Dark Band + Homepage Graph Link) */}
      <HowItWorksBand
        eyebrow="WORKFLOW"
        heading="How it works"
        intro="Four straightforward steps from uploading your plans to receiving audited, bid-ready files."
        items={HOW_IT_WORKS}
        footnote="Most estimates are delivered in 24 to 48 hours."
      />

      {/* 06. Projects we estimate + What's the same on every service */}
      <section className="sv-light-band is-ruled">
        <div className="sv-container">
          <div className="sv-eyebrow-row">
            <span className="sv-pill-light">SECTORS</span>
            <span className="sv-index-light">06 / PROJECT TYPES</span>
          </div>
          <h2 className="sv-h2-light">
            Projects we <span className="sv-accent">estimate</span>
          </h2>

          <Reveal variant="card" staggerChildren className="sv-sectors-grid">
            {PROJECTS.map((sector) => {
              const Icon = sector.icon;
              return (
                <article key={sector.title} className="sv-sector-card">
                  <span className="sv-icon-box" aria-hidden="true">
                    <Icon size={20} strokeWidth={2} />
                  </span>
                  <h3>{sector.title}</h3>
                  <p>{sector.description}</p>
                </article>
              );
            })}
          </Reveal>

          <div className="sv-same-box">
            <div className="sv-eyebrow-row">
              <span className="sv-pill-dark">INCLUDED STANDARDS</span>
            </div>
            <h2>What&apos;s the same on every service</h2>
            <ul className="sv-same-list">
              {SERVICE_GUARANTEES.map((item) => (
                <li key={item}>
                  <span className="sv-same-check" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 07. What it costs + FAQs */}
      <section className="sv-light-band is-ruled">
        <div className="sv-container">
          <div className="sv-cost-card">
            <div>
              <div className="sv-eyebrow-row">
                <span className="sv-pill-light">TRANSPARENT PRICING</span>
              </div>
              <h2>What it costs</h2>
              <p>
                You can pay per project or choose a monthly plan. Either way,
                there&apos;s no long-term contract. The price of a single
                project depends on its size, the number of trades, how complete
                the drawings are, and how soon you need it. We quote it after
                we&apos;ve seen your documents, and the quote is free.
              </p>
            </div>
            <MagneticButton fill="dark">
              <Link className="sv-cta-primary" href="/get-a-quote/">
                <span>Get My Free Quote</span>
                <span className="sv-cta-circle" aria-hidden="true">
                  <ArrowUpRight size={17} strokeWidth={2.4} />
                </span>
              </Link>
            </MagneticButton>
          </div>

          <div className="sv-faq-grid">
            <div>
              <div className="sv-eyebrow-row">
                <span className="sv-pill-light">SERVICES FAQS</span>
              </div>
              <h2 className="sv-h2-light">
                Construction takeoff and{" "}
                <span className="sv-accent">estimating FAQs</span>
              </h2>
              <p className="sv-sub-light">
                Quick answers on combining trades, pricing, and nationwide U.S.
                coverage.
              </p>
            </div>
            <AboutFaqAccordion items={SERVICES_FAQS} />
          </div>
        </div>
      </section>

      {/* 08. Final CTA Banner */}
      <section className="sv-final-section">
        <div className="sv-container">
          <div className="sv-final-banner">
            <div className="sv-grid-bg" aria-hidden="true" />
            <div className="sv-hero-glow" aria-hidden="true" />

            <div className="sv-final-inner">
              <div className="sv-final-copy">
                <span className="sv-pill-dark">GET STARTED</span>
                <h2>Tell us what you&apos;re pricing</h2>
                <p>
                  Upload your drawings and we&apos;ll reply with a fixed price
                  and delivery date.
                </p>
              </div>

              <MagneticButton fill="dark">
                <Link className="sv-cta-primary" href="/get-a-quote/">
                  <span>Get My Free Quote</span>
                  <span className="sv-cta-circle" aria-hidden="true">
                    <ArrowUpRight size={17} strokeWidth={2.4} />
                  </span>
                </Link>
              </MagneticButton>
            </div>

            <nav className="sv-final-links" aria-label="Related links">
              <Link href="/about/">About Us ↗</Link>
              <Link href="/mechanical-estimating-services/">
                Mechanical Estimating ↗
              </Link>
              <Link href="/contact/">Contact Us ↗</Link>
            </nav>
          </div>
        </div>
      </section>

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Construction Takeoff Services by Trade | Good Estimating",
          url: `${business.url}/services/`,
          description:
            "Construction takeoff services and estimates for U.S. contractors: bid estimates, quantity takeoffs, budgets, and every CSI trade. Get a free, fixed quote.",
          provider: { "@id": `${business.url}/#organization` },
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
