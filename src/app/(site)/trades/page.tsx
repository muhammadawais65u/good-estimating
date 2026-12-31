import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, Phone } from "lucide-react";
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
import { business, sampleHref } from "@/content/business";
import "../about/about.css";
import "../services/services.css";
import "../services/service-detail.css";
import "./trades.css";

export const metadata: Metadata = {
  title: "Subcontractor Estimating Services by Trade | Good Estimating",
  description:
    "Subcontractor estimating services for 12 trades, from sitework and concrete to HVAC and electrical. Order only the scope you install. Free, fixed quote.",
  keywords: [
    "subcontractor estimating services",
    "trade estimating services",
    "specialty trade estimating",
    "trade takeoffs",
    "takeoffs for subcontractors",
  ],
  alternates: {
    canonical: `${business.url}/trades/`,
  },
  openGraph: {
    title: "Subcontractor Estimating Services by Trade | Good Estimating",
    description:
      "Subcontractor estimating services for 12 trades, from sitework and concrete to HVAC and electrical. Order only the scope you install. Free, fixed quote.",
    url: `${business.url}/trades/`,
    siteName: business.name,
    locale: "en_US",
    type: "website",
  },
};

const TRADE_GROUPS = [
  {
    title: "Site and structure",
    count: "5 TRADES · DIV 03–06 & 31–33",
    isFour: false,
    trades: [
      {
        id: "sitework-earthwork",
        division: "Div 31–33",
        name: "Sitework & Earthwork",
        text: "Cut and fill measured to subgrade, plus utilities by size and paving by section.",
        image: "/images/trades/photos/01-sitework.jpg",
        alt: "Commercial sitework and earthwork excavation jobsite",
        href: "#quote",
      },
      {
        id: "concrete",
        division: "Div 03",
        name: "Concrete",
        text: "Yardage by element and mix, with form area and rebar weight broken out.",
        image: "/images/trades/photos/02-concrete.jpg",
        alt: "Commercial concrete foundation formwork and rebar reinforcement",
        href: "/services/concrete-estimating-services/",
      },
      {
        id: "masonry",
        division: "Div 04",
        name: "Masonry",
        text: "Block, brick, and stone counts, with the grout, steel, ties, and lintels behind them.",
        image: "/images/trades/photos/03-masonry.jpg",
        alt: "Commercial masonry brick veneer and CMU block wall construction",
        href: "#quote",
      },
      {
        id: "metals",
        division: "Div 05",
        name: "Metals",
        text: "Tonnage by member, plus the stairs, railings, and supports found across the full set.",
        image: "/images/trades/photos/04-metals.jpg",
        alt: "Structural steel beams and metal decking on a commercial jobsite",
        href: "#quote",
      },
      {
        id: "wood-framing-millwork",
        division: "Div 06",
        name: "Wood, Framing & Millwork",
        text: "A clear list by size, length, and grade, with trusses, hardware, trim, and cabinets.",
        image: "/images/trades/photos/05-wood.jpg",
        alt: "Wood structural framing, roof trusses, and rough carpentry",
        href: "#quote",
      },
    ],
  },
  {
    title: "Building envelope and interiors",
    count: "3 TRADES · DIV 07–09",
    isFour: false,
    trades: [
      {
        id: "roofing-insulation-waterproofing",
        division: "Div 07",
        name: "Roofing, Insulation & Waterproofing",
        text: "True sloped area, edges, flashing, and penetrations, plus insulation and membranes.",
        image: "/images/trades/photos/06-roofing.jpg",
        alt: "Commercial flat roofing membrane, insulation, and waterproofing",
        href: "#quote",
      },
      {
        id: "doors-windows-glazing",
        division: "Div 08",
        name: "Doors, Windows & Glazing",
        text: "Every opening counted on the plans, then checked against the schedules.",
        image: "/images/trades/photos/07-glazing.jpg",
        alt: "Commercial architectural glass curtain wall and storefront installation",
        href: "#quote",
      },
      {
        id: "drywall-finishes",
        division: "Div 09",
        name: "Drywall & Finishes",
        text: "Board by type, side, and layer, with studs, ceilings, and finishes by room.",
        image: "/images/trades/photos/08-drywall.jpg",
        alt: "Commercial interior metal stud framing, gypsum drywall, and ceiling grid",
        href: "#quote",
      },
    ],
  },
  {
    title: "Mechanical, electrical, plumbing, and fire protection",
    count: "4 TRADES · DIV 21–28",
    isFour: true,
    trades: [
      {
        id: "fire-sprinklers",
        division: "Div 21",
        name: "Fire Sprinklers",
        text: "Heads, pipe, and risers from the layout, or a clear budget when there isn't one yet.",
        image: "/images/trades/photos/09-fire.jpg",
        alt: "Commercial fire sprinkler piping, risers, and overhead heads",
        href: "#quote",
      },
      {
        id: "plumbing",
        division: "Div 22",
        name: "Plumbing",
        text: "Pipe by system, size, and material, vertical runs included, with fixtures and valves.",
        image: "/images/trades/photos/10-plumbing.jpg",
        alt: "Commercial plumbing copper domestic water lines and cast-iron risers",
        href: "#quote",
      },
      {
        id: "hvac-mechanical",
        division: "Div 23",
        name: "HVAC & Mechanical",
        text: "Duct by size, gauge, and weight, with fittings, equipment, piping, and air devices.",
        image: "/images/trades/photos/11-hvac.jpg",
        alt: "Commercial galvanized HVAC ductwork and mechanical piping",
        href: "/mechanical-estimating-services/",
      },
      {
        id: "electrical-low-voltage",
        division: "Div 26–28",
        name: "Electrical & Low Voltage",
        text: "Fixtures and devices by type, conduit and wire by size, and each low voltage system.",
        image: "/images/trades/photos/12-electrical.jpg",
        alt: "Commercial electrical switchgear, EMT conduit racks, and data cabling",
        href: "#quote",
      },
    ],
  },
] as const;

const PARTIAL_SCOPES = [
  {
    work: "Grading",
    order: "Cut, fill, topsoil, and net import or export, without utilities or paving",
    trade: "Sitework & Earthwork",
    href: "#sitework-earthwork",
  },
  {
    work: "Rebar",
    order: "Reinforcing steel by bar size and element, without concrete volumes",
    trade: "Concrete",
    href: "#concrete",
  },
  {
    work: "Brick or stone veneer",
    order: "Veneer, ties, flashing, and lintels, without the structural block",
    trade: "Masonry",
    href: "#masonry",
  },
  {
    work: "Miscellaneous metals",
    order: "Stairs, railings, and supports, not the main frame",
    trade: "Metals",
    href: "#metals",
  },
  {
    work: "Millwork",
    order: "Cabinets, countertops, paneling, and trim, without the framing",
    trade: "Wood, Framing & Millwork",
    href: "#wood-framing-millwork",
  },
  {
    work: "Insulation",
    order: "Wall, roof, floor, and ceiling insulation by type and R-value, without the roofing",
    trade: "Roofing, Insulation & Waterproofing",
    href: "#roofing-insulation-waterproofing",
  },
  {
    work: "Glazing",
    order: "Storefront, curtain wall, windows, or interior glass, without the doors and hardware",
    trade: "Doors, Windows & Glazing",
    href: "#doors-windows-glazing",
  },
  {
    work: "Paint, tile, or flooring",
    order: "Any single finish, measured by room",
    trade: "Drywall & Finishes",
    href: "#drywall-finishes",
  },
  {
    work: "Sheet metal",
    order: "Ductwork and fittings only, by size and gauge",
    trade: "HVAC & Mechanical",
    href: "#hvac-mechanical",
  },
  {
    work: "Low voltage",
    order: "Data, security, audiovisual, or fire alarm, without the power scope",
    trade: "Electrical & Low Voltage",
    href: "#electrical-low-voltage",
  },
] as const;

const CROSS_SHEETS = [
  {
    trade: "Metals",
    detail: "lintels on architectural sheets, bollards on civil, and supports on mechanical",
  },
  {
    trade: "Roofing",
    detail: "curbs, vents, and pipes that show up on the mechanical and plumbing sheets",
  },
  {
    trade: "Masonry",
    detail: "patterns on the architectural sheets and reinforcement on the structural ones",
  },
  {
    trade: "Drywall",
    detail: "deck heights that need the structural sheets to confirm",
  },
  {
    trade: "Electrical",
    detail: "equipment power that has to match the mechanical schedules",
  },
] as const;

const SCOPE_BOUNDARIES = [
  {
    item: "Footing excavation",
    carrier: "Concrete or sitework",
  },
  {
    item: "Trenching for underground plumbing",
    carrier: "Plumbing, the excavator, or the general contractor",
  },
  {
    item: "Water and sewer lines outside the building",
    carrier: "Plumbing or site utilities",
  },
  {
    item: "Underground fire line",
    carrier: "Fire sprinklers or site utilities",
  },
  {
    item: "Card readers and electric strikes",
    carrier: "Door hardware or low voltage",
  },
  {
    item: "HVAC controls",
    carrier: "Mechanical, electrical, or a separate controls vendor",
  },
] as const;

const TRADE_WORKFLOW: readonly WorkflowStep[] = [
  {
    num: "01",
    tag: "STEP 01",
    title: "Send the set",
    description:
      "Upload the drawings, specs, and addenda, and tell us which trade you're bidding.",
    metric: "DRAWINGS · SPECS · TRADE SCOPE",
    percent: 25,
    icon: "upload",
    bars: [90, 42, 24, 18],
  },
  {
    num: "02",
    tag: "STEP 02",
    title: "Approve a fixed quote",
    description:
      "We confirm what's in your scope, the price, and the delivery date.",
    metric: "SCOPE · FIXED PRICE · DATE",
    percent: 50,
    icon: "review",
    bars: [92, 86, 44, 26],
  },
  {
    num: "03",
    tag: "STEP 03",
    title: "We take off your trade",
    description:
      "Quantities are measured on your plans and color-coded, with pricing added if you ordered it.",
    metric: "COLOR-CODED TAKEOFF · LOCAL RATES",
    percent: 75,
    icon: "calc",
    bars: [95, 88, 92, 54],
  },
  {
    num: "04",
    tag: "STEP 04",
    title: "We check it and send it",
    description:
      "A second estimator reviews the work, then you get an editable Excel file and marked-up PDFs.",
    metric: "2ND QA REVIEW · EXCEL + PDF",
    percent: 100,
    icon: "deliver",
    bars: [100, 96, 98, 100],
  },
];

const WHO_ORDERS = [
  {
    num: "01",
    title: "Subcontractors",
    text: "Subcontractors with more bid invitations than estimating time",
  },
  {
    num: "02",
    title: "Fabricators & suppliers",
    text: "Fabricators, shops, and suppliers who need clean counts to quote from",
  },
  {
    num: "03",
    title: "General contractors",
    text: "General contractors checking a sub's number, or covering a trade when no quote has arrived",
  },
  {
    num: "04",
    title: "Builders & developers",
    text: "Builders and developers who need the cost of one scope before they commit",
  },
] as const;

const TRADES_FAQS = [
  [
    "What's the difference between a service and a trade?",
    "A service is the kind of help you need, such as a quantity takeoff, a bid estimate, or an early budget. A trade is the scope we do it for, such as concrete or plumbing. Tell us both, like \"a takeoff for drywall,\" and we'll quote it.",
  ],
  [
    "I install two trades. Is that two orders?",
    "No. List everything you install and we'll quote it as one fixed price. Each trade gets its own section in the Excel file.",
  ],
  [
    "Do you do takeoffs for subcontractors with small jobs?",
    "Yes. There's no minimum on pay-per-project work, so you can send one small scope or a full trade package.",
  ],
  [
    "How long does a single-trade estimate take?",
    "Most estimates are delivered in 24 to 48 hours, and larger projects may take longer. Send your bid date with the plans, and we'll confirm the delivery date in your quote.",
  ],
  [
    "What if an addendum changes my scope?",
    "Send it over. Minor changes are updated at no charge. If it changes your scope in a major way, we'll quote the update before starting.",
  ],
  [
    "Do you provide shop drawings or engineering?",
    "No. We prepare quantities and costs for bidding and budgeting. Shop drawings, load and hydraulic calculations, and design stay with your fabricator, designer, or engineer.",
  ],
  [
    "How much do trade estimating services cost?",
    "It depends on your trade, the number of sheets, how complete the drawings are, and whether you want quantities only or full pricing. We review the set first and send a fixed quote.",
  ],
] as const;

export default function TradesPage() {
  return (
    <div className="trades-page">
      {/* 01. Clean Dark Split Hero (Content Left + Framed Photo Right) */}
      <section className="sd-hero">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sd-hero-glow" aria-hidden="true" />

        <div className="sv2-wrap">
          <Breadcrumbs label="Trades" path="/trades/" />

          <div className="sd-hero-grid">
            <div>
              <div className="sv2-eyebrow">
                <span className="sv2-pill-dark">TRADES</span>
              </div>

              <TextReveal
                as="h1"
                variant="lines"
                scroll={false}
                delay={0.1}
                className="sv2-hero-title"
              >
                Subcontractor Estimating Services{" "}
                <span className="sv2-accent">for Every Trade</span>
              </TextReveal>

              <p className="sv2-hero-lead">
                A sub bids one part of the building, and that part has to be
                right. Our subcontractor estimating services measure and price
                one trade at a time, in the units your crew and suppliers
                already use. Pick your trade to see what we count and how we
                measure it.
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

                <a className="sv2-more" href={sampleHref}>
                  <span>Email Me the Samples</span>
                  <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="ab-hero-photo-frame">
              <div className="ab-hero-photo-inner img-zoom">
                <Image
                  src="/images/trades-hero.jpg"
                  alt="Building plans with each trade's scope marked in its own color"
                  width={900}
                  height={675}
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

      {/* 02. Choose your trade (3 CSI Groups with Real Photography for All 12 Trades) */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Choose your{" "}
            <span data-accent className="sv2-accent">
              trade
            </span>
          </ScrollFillText>
          <p className="sd-lead-sub">
            Each trade has its own page with the scope we cover, how we measure
            it, and what to send.
          </p>

          {TRADE_GROUPS.map((group) => (
            <div key={group.title} className="tr-group">
              <div className="tr-group-head">
                <h3>{group.title}</h3>
                <span className="tr-group-count">{group.count}</span>
              </div>

              <Reveal
                variant="card"
                staggerChildren
                className={`tr-cards-grid${group.isFour ? " is-four" : ""}`}
              >
                {group.trades.map((trade) => (
                  <Link
                    key={trade.id}
                    id={trade.id}
                    href={trade.href}
                    className="tr-card"
                  >
                    <div className="tr-card-media img-zoom">
                      <Image
                        src={trade.image}
                        alt={trade.alt}
                        width={800}
                        height={500}
                        quality={76}
                        sizes="(max-width: 720px) 92vw, (max-width: 1024px) 46vw, 360px"
                        className="tr-card-img"
                      />
                      <span className="tr-div-badge">{trade.division}</span>
                    </div>
                    <div className="tr-card-body">
                      <div className="tr-card-top">
                        <h4>{trade.name}</h4>
                        <span className="sv2-go" aria-hidden="true">
                          <ArrowUpRight size={15} strokeWidth={2.2} />
                        </span>
                      </div>
                      <p>{trade.text}</p>
                    </div>
                  </Link>
                ))}
              </Reveal>
            </div>
          ))}

          <div className="tr-notes-bar">
            <div className="tr-note-box">
              Bidding more than one of these systems? See{" "}
              <Link href="/services/#mep-estimating">MEP Estimating</Link>. We
              price them as one package and keep a separate total for each.
            </div>
            <div className="tr-note-box">
              Don&apos;t see your trade? Our specialty trade estimating also
              covers specialties, equipment, furnishings, and conveying systems
              (Divisions 10–14).
            </div>
          </div>
        </div>
      </section>

      {/* 03. Order only the part you install (Partial-Scope Matrix on White) */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Order only the{" "}
            <span data-accent className="sv2-accent">
              part you install
            </span>
          </ScrollFillText>
          <p className="sd-lead-sub">
            Many subs don&apos;t install a full CSI division. Here are some of
            the scopes you can order on their own.
          </p>

          <Reveal variant="fade-up" className="tr-matrix-wrap">
            <table className="tr-matrix">
              <thead>
                <tr>
                  <th scope="col">Your work</th>
                  <th scope="col">What you can order</th>
                  <th scope="col">Trade page</th>
                </tr>
              </thead>
              <tbody>
                {PARTIAL_SCOPES.map((row) => (
                  <tr key={row.work}>
                    <th scope="row">{row.work}</th>
                    <td>{row.order}</td>
                    <td>
                      <a className="tr-matrix-link" href={row.href}>
                        <span>{row.trade}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>

          <p className="tr-matrix-foot">
            If your scope is split another way, tell us where your work starts
            and stops, and we&apos;ll quote that.
          </p>
        </div>
      </section>

      {/* 04. One trade, read from the full set (Dark Blueprint Cross-Discipline Audit) */}
      <section className="sv2-sec is-dark">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap tr-audit-grid">
          <div>
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              One trade, read from{" "}
              <span className="sv2-accent">the full set</span>
            </TextReveal>
            <p className="sv2-dark-copy">
              Some of your work is drawn on somebody else&apos;s sheets. When
              you order one trade, we still look through the other disciplines
              for items that belong to you.
            </p>
            <p className="tr-audit-note">
              That&apos;s why we ask for the full set when you have it, not only
              the sheets for your trade.
            </p>
          </div>

          <Reveal variant="fade-up">
            <ul className="tr-trace-list">
              {CROSS_SHEETS.map((item) => (
                <li key={item.trade}>
                  <span className="tr-trace-tag">{item.trade}</span>
                  <span className="tr-trace-text">{item.detail}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 05. Where your scope stops (Scope Boundary Ledger on Cream) */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Where your{" "}
            <span data-accent className="sv2-accent">
              scope stops
            </span>
          </ScrollFillText>
          <p className="sd-lead-sub">
            Some items could belong to more than one trade. If nobody settles
            who carries them, they get missed or priced twice. These are common
            ones:
          </p>

          <Reveal variant="card" staggerChildren className="tr-boundary-grid">
            {SCOPE_BOUNDARIES.map((row) => (
              <article key={row.item} className="tr-boundary-card">
                <span className="tr-boundary-kicker">SHARED ITEM</span>
                <h3>{row.item}</h3>
                <p>{row.carrier}</p>
              </article>
            ))}
          </Reveal>

          <p className="tr-boundary-foot">
            We write down the limit we used in your inclusions and exclusions,
            so you and the general contractor can both see what your number
            covers.
          </p>
        </div>
      </section>

      {/* 06. Trade takeoffs, with or without pricing (Contrast Split on White) */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Trade takeoffs,{" "}
            <span data-accent className="sv2-accent">
              with or without pricing
            </span>
          </ScrollFillText>

          <div className="tr-options-split">
            <Reveal variant="fade-up" className="tr-option-card">
              <span className="tr-option-tag">OPTION 01 · COUNTS ONLY</span>
              <h3>Quantities only</h3>
              <p>
                Counts and measurements in Excel with marked-up plans. Add your
                own unit prices, or send the list to your suppliers for quotes.
              </p>
            </Reveal>

            <Reveal variant="fade-up" delay={0.08} className="tr-option-card is-dark">
              <span className="tr-option-tag">OPTION 02 · FULL ESTIMATE</span>
              <h3>Quantities with pricing</h3>
              <p>
                The same takeoff with labor, material, and equipment priced for
                your project location. If you have your own labor units,
                production rates, or vendor quotes, send them and we&apos;ll use
                those.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 07. How it works (Same Pinned GSAP Workflow Graph) */}
      <ProcessWorkflow
        id="how-trade-takeoffs-work"
        eyebrow="TRADE WORKFLOW"
        indexLabel="07 / HOW IT WORKS"
        heading="How it"
        accentText="works"
        lead="Four clear steps from sending your drawings to receiving an audited trade takeoff or estimate."
        ctaLabel="Get My Free Quote"
        ctaHref="#quote"
        steps={TRADE_WORKFLOW}
        barLabels={["SEND SET", "QUOTE", "TAKEOFF", "DELIVER"]}
      />

      {/* 08. Who orders estimates by trade (4-Column Hairline Strip on Cream) */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Who orders estimates{" "}
            <span data-accent className="sv2-accent">
              by trade
            </span>
          </ScrollFillText>

          <Reveal variant="card" staggerChildren className="sv2-cols">
            {WHO_ORDERS.map((item) => (
              <div key={item.num} className="sv2-col">
                <span className="sv2-col-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 09. Subcontractor estimating FAQs (Sticky Left + Accordion on White) */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap sv2-split is-faq">
          <div className="sv2-stick">
            <ScrollFillText as="h2" className="sv2-h2">
              Subcontractor estimating{" "}
              <span data-accent className="sv2-accent">
                FAQs
              </span>
            </ScrollFillText>
          </div>
          <AboutFaqAccordion items={TRADES_FAQS} />
        </div>
      </section>

      {/* 10. Tell us what you install (#quote — Dark Split Quote Form) */}
      <section id="quote" className="sv2-sec is-dark sv2-quote-sec">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap sv2-split">
          <div>
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              Tell us what{" "}
              <span className="sv2-accent">you install</span>
            </TextReveal>
            <p className="sv2-dark-copy">
              Upload your drawings, name your trade, and we&apos;ll reply with a
              fixed price and a delivery date.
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
          </div>

          <ServicesQuoteForm
            defaultService="Quantity & Material Takeoffs"
            submitLabel="Get My Free Quote"
          />
        </div>
      </section>

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Subcontractor Estimating Services by Trade",
          serviceType: "Trade-Specific Construction Estimating and Takeoffs",
          provider: { "@id": `${business.url}/#organization` },
          areaServed: { "@type": "Country", name: "United States" },
          url: `${business.url}/trades/`,
          description:
            "Subcontractor estimating services for 12 trades, from sitework and concrete to HVAC and electrical. Order only the scope you install.",
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: TRADES_FAQS.map(([question, answer]) => ({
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
