import type { Metadata } from "next";
import Image from "next/image";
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
import "../../about/about.css";
import "../services.css";
import "../service-detail.css";
import "../../trades/trades.css";
import "../trade-detail.css";

export const metadata: Metadata = {
  title: "Concrete Estimating Services & Takeoffs | Good Estimating",
  description:
    "Concrete estimating services for footings, slabs, walls, columns, formwork, and rebar. Itemized in Excel with marked-up plans. Get a free, fixed quote.",
  keywords: [
    "concrete estimating services",
    "concrete takeoff services",
    "rebar takeoff",
    "formwork estimating",
    "foundation estimate",
  ],
  alternates: {
    canonical: `${business.url}/services/concrete-estimating-services/`,
  },
  openGraph: {
    title: "Concrete Estimating Services & Takeoffs | Good Estimating",
    description:
      "Concrete estimating services for footings, slabs, walls, columns, formwork, and rebar. Itemized in Excel with marked-up plans. Get a free, fixed quote.",
    url: `${business.url}/services/concrete-estimating-services/`,
    siteName: business.name,
    locale: "en_US",
    type: "website",
  },
};

const CONCRETE_COVERS = [
  {
    num: "01",
    code: "03 30 00",
    title: "Foundations",
    text: "Spread and strip footings, grade beams, pile caps, mats, and stem walls — separated by concrete mix strength, pour elevation, and footing schedule mark.",
  },
  {
    num: "02",
    code: "03 30 53",
    title: "Slabs",
    text: "Slab on grade, elevated slabs, concrete on metal deck, and equipment pads — including thickened edges, turndowns, trench drains, and depressed slab zones.",
  },
  {
    num: "03",
    code: "03 31 00",
    title: "Vertical work",
    text: "Walls, columns, piers, elevator cores, and tilt-up panels — calculated by pour height with door, window, and MEP blockouts cleanly deducted.",
  },
  {
    num: "04",
    code: "03 11 00",
    title: "Formwork",
    text: "Square feet of contact area (SFCA), broken out by element type and height so your crew can price panel systems, shoring, and reuse cycles accurately.",
  },
  {
    num: "05",
    code: "03 21 00",
    title: "Reinforcement",
    text: "Rebar by bar size and weight, welded wire mesh, dowels, couplers, and laps — tallied from structural plans, schedules, and general notes.",
  },
  {
    num: "06",
    code: "03 15 00",
    title: "Accessories",
    text: "Vapor barrier, control and expansion joints, waterstops, embeds, anchor bolts, chamfer strips, and curing compounds tracked line by line.",
  },
  {
    num: "07",
    code: "32 13 00",
    title: "Site concrete",
    text: "Curbs, gutters, sidewalks, ADA ramps, dumpster pads, and heavy-duty paving — measured by section thickness and finish when included in your scope.",
  },
] as const;

const MEASURE_ROWS = [
  {
    item: "Footings and foundations",
    unit: "Cubic yards",
    method: "By type and mix, from the plans and sections",
  },
  {
    item: "Slabs",
    unit: "Cubic yards, square feet",
    method: "By thickness, with turndowns and depressions added",
  },
  {
    item: "Walls and columns",
    unit: "Cubic yards",
    method: "By height and pour, with openings deducted",
  },
  {
    item: "Formwork",
    unit: "Square feet of contact area",
    method: "By element, so reuse can be priced",
  },
  {
    item: "Rebar",
    unit: "Pounds or tons",
    method: "By bar size, with laps and hooks",
  },
  {
    item: "Joints",
    unit: "Linear feet",
    method: "Control, construction, and expansion joints",
  },
  {
    item: "Finishing and curing",
    unit: "Square feet",
    method: "By finish type",
  },
] as const;

const SAMPLE_TAKEOFF_LINES = [
  {
    csi: "03 30 00",
    element: "Continuous Strip Footings (F1–F4)",
    spec: "4,000 PSI · 24\"×12\"",
    qty: "148.5 CY",
    waste: "+7% (10.4 CY)",
    extra: "1,782 SFCA Forms",
  },
  {
    csi: "03 30 00",
    element: "Spread Footings & Pile Caps",
    spec: "4,500 PSI · 18\"–30\" Deep",
    qty: "92.0 CY",
    waste: "+5% (4.6 CY)",
    extra: "864 SFCA Forms",
  },
  {
    csi: "03 30 53",
    element: "6\" Slab-on-Grade w/ Turndowns",
    spec: "3,500 PSI · 15-Mil Vapor Barrier",
    qty: "312.4 CY",
    waste: "+6% (18.7 CY)",
    extra: "16,870 SF Finish",
  },
  {
    csi: "03 31 00",
    element: "12\" Cast-in-Place Foundation Walls",
    spec: "4,000 PSI · Openings Deducted",
    qty: "118.2 CY",
    waste: "+5% (5.9 CY)",
    extra: "6,384 SFCA Both Sides",
  },
  {
    csi: "03 21 00",
    element: "Reinforcing Steel (#4, #5, #6 Gr. 60)",
    spec: "Incl. 40d Laps, 90° Hooks & Dowels",
    qty: "24.85 Tons",
    waste: "Listed by Bar Size",
    extra: "49,700 LBS Total",
  },
  {
    csi: "03 15 00",
    element: "Saw-Cut Control & Expansion Joints",
    spec: "15'×15' Grid · 1/2\" Premolded Filler",
    qty: "2,460 LF",
    waste: "Sheet S1.01–S3.04",
    extra: "Anchor Bolts: 84 EA",
  },
] as const;

const PRICE_DETAILS = [
  {
    tag: "DETAIL 01 · READY-MIX",
    title: "Mix design",
    description:
      "Footings, slabs, and columns often call for different strengths. We list concrete by mix, so your ready-mix quote matches the job — separating 3,000, 4,000, and 5,000 PSI pours, air-entrained exterior mixes, and pumpable mixes instead of lumping them into one blended yardage.",
  },
  {
    tag: "DETAIL 02 · SECTIONS & DETAILS",
    title: "Thickened edges and steps",
    description:
      "Slab turndowns, step footings, and depressions are easy to miss on a plan view. We work from the sections and details as well, tracing every perimeter haunch, interior load-bearing thickening, elevator pit, and loading dock drop so volume and edge-forming stay accurate.",
  },
  {
    tag: "DETAIL 03 · REINFORCEMENT",
    title: "Laps and hooks",
    description:
      "Rebar weight taken straight from bar spacing comes up short. We include laps, hooks, and bends based on the structural notes — factoring development lengths, corner bars, column dowels, and standard tie-bar waste so your steel tonnage holds up against supplier quotes.",
  },
  {
    tag: "DETAIL 04 · COMPOSITE DECKS",
    title: "Metal deck volume",
    description:
      "Concrete on metal deck has to fill the flutes. We use the deck profile, not only the slab thickness — applying the exact composite gauge profile (such as 1.5\" or 3\" deck flutes) plus pour-stop edge depths so elevated deck pours never run short on bid day.",
  },
] as const;

const CONCRETE_PROJECTS = [
  {
    num: "01",
    title: "Homes and multifamily",
    text: "Slabs, basements, crawl spaces, post-tensioned slabs, and garage foundations.",
  },
  {
    num: "02",
    title: "Commercial buildings",
    text: "Foundations, slabs on grade, elevated decks, shear cores, and elevator pits.",
  },
  {
    num: "03",
    title: "Warehouses",
    text: "Tilt-up panels, thick industrial floor slabs, heavy-duty aprons, and dock pits.",
  },
  {
    num: "04",
    title: "Parking structures",
    text: "Columns, beams, post-tensioned ramps, spandrels, and elevated structural slabs.",
  },
  {
    num: "05",
    title: "Civil work",
    text: "Retaining walls, box culverts, concrete curbs, gutters, and municipal sidewalks.",
  },
] as const;

const CONCRETE_WORKFLOW: readonly WorkflowStep[] = [
  {
    num: "01",
    tag: "STEP 01",
    title: "Send the structural set",
    description:
      "Send the structural set. We confirm the scope and quote a fixed price.",
    metric: "STRUCTURAL · ARCH · CIVIL SHEETS",
    percent: 20,
    icon: "upload",
    bars: [92, 34, 22, 16, 12],
  },
  {
    num: "02",
    tag: "STEP 02",
    title: "Read general notes & specs",
    description:
      "We read the general notes for mix design, bar laps, and cover before measuring.",
    metric: "PSI MIXES · LAPS · COVER SPECS",
    percent: 40,
    icon: "review",
    bars: [95, 90, 40, 24, 18],
  },
  {
    num: "03",
    tag: "STEP 03",
    title: "Measure & color-code elements",
    description:
      "Each footing, wall, column, and slab is measured and color-coded on your plans.",
    metric: "COLOR-CODED BY ELEMENT & POUR",
    percent: 60,
    icon: "calc",
    bars: [96, 94, 92, 46, 28],
  },
  {
    num: "04",
    tag: "STEP 04",
    title: "Formwork, rebar & local pricing",
    description:
      "We calculate formwork and rebar by element, then add labor, material, equipment, and pumping if you want a priced estimate.",
    metric: "SFCA · REBAR TONS · PUMPING",
    percent: 80,
    icon: "calc",
    bars: [98, 96, 94, 92, 56],
  },
  {
    num: "05",
    tag: "STEP 05",
    title: "2nd-estimator QA & delivery",
    description:
      "A second estimator checks the volumes and steel weight, and you get the Excel file and marked-up PDFs.",
    metric: "VOLUME + STEEL QA · EXCEL + PDF",
    percent: 100,
    icon: "deliver",
    bars: [100, 98, 98, 96, 100],
  },
];

const WHO_USES_CONCRETE = [
  {
    num: "01",
    title: "Concrete contractors",
    text: "Concrete contractors who want to bid more work with their own unit prices",
  },
  {
    num: "02",
    title: "General contractors",
    text: "General contractors who self-perform foundations or need to check a sub's yardage",
  },
  {
    num: "03",
    title: "Builders",
    text: "Builders who need a foundation cost before they price a house",
  },
  {
    num: "04",
    title: "Developers",
    text: "Developers comparing tilt-up, cast-in-place, and other structural options",
  },
] as const;

const COST_FACTORS = [
  "The number of structural sheets and details",
  "How many different footing, wall, and slab types there are",
  "Whether you need rebar and formwork, or concrete volume only",
  "Quantities only, or a full estimate with labor and equipment",
  "Your deadline, if you need rush delivery",
] as const;

const CONCRETE_FAQS = [
  [
    "Do you include rebar in a concrete takeoff?",
    "Yes. We list rebar by size with total weight, including laps and hooks from the structural notes. These are estimating quantities, not shop drawings or bar lists for fabrication.",
  ],
  [
    "Do you add waste?",
    "We show it separately. You'll see the net volume and the waste allowance, and you can change the percentage to suit your crew.",
  ],
  [
    "Is excavation included?",
    "Excavation and backfill belong to earthwork (Division 31), so we leave them out unless you ask. If you dig your own footings, tell us and we'll add it.",
  ],
  [
    "Can you estimate a residential foundation?",
    "Yes. A foundation estimate can cover a house slab, basement, or crawl space, as well as commercial and industrial concrete.",
  ],
  [
    "Can I order a rebar takeoff by itself?",
    "Yes. We can list reinforcing steel by bar size and element, without concrete volumes or pricing.",
  ],
  [
    "Is formwork estimating included?",
    "Yes, when forms are in your scope. We measure contact area by element, so you can price it with your own forming system and number of reuses.",
  ],
  [
    "How much do concrete takeoff services cost?",
    "The price depends on the number of structural sheets, the variety of footings and walls, and whether you want rebar, formwork, and pricing included. You'll have a fixed quote before we begin.",
  ],
] as const;

export default function ConcreteEstimatingPage() {
  return (
    <div className="services-page">
      {/* 01. Dark Split Hero with LIVE SCOPE Inspection Viewport */}
      <section className="sd-hero">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sd-hero-glow" aria-hidden="true" />

        <div className="sv2-wrap">
          <Breadcrumbs
            label="Concrete"
            path="/services/concrete-estimating-services/"
            parent={{ label: "Trades", path: "/trades/" }}
          />

          <div className="sd-hero-grid">
            <div>
              <div className="sv2-eyebrow">
                <span className="sv2-pill-dark">TRADES · DIV 03</span>
              </div>

              <TextReveal
                as="h1"
                variant="lines"
                scroll={false}
                delay={0.1}
                className="sv2-hero-title"
              >
                Concrete Estimating Services &amp;{" "}
                <span className="sv2-accent">Concrete Takeoffs</span>
              </TextReveal>

              <p className="sv2-hero-lead">
                Yards of concrete are the easy part. Forms, rebar, and finishing
                are where concrete bids are won or lost. Our concrete estimating
                services break out all of it, element by element, so you can see
                what you&apos;re pricing.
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

                <a className="sv2-more" href="#sample-takeoff">
                  <span>See Concrete Takeoff Format</span>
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
                  <span className="sd-code-pill">DIV 03</span>
                </div>
                <div className="sd-bars-ind" aria-hidden="true">
                  <span />
                  <span className="is-active" />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="sd-viewport">
                <Image
                  src="/images/concrete-foundation-plan.jpg"
                  alt="Foundation plan with footings marked for a concrete takeoff"
                  width={900}
                  height={675}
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
                  style={{ top: "22%", left: "22%" }}
                  aria-hidden="true"
                >
                  <span className="sd-hs-pill">Footings &amp; Turndowns (CY)</span>
                  <span className="sd-hs-stem" />
                  <span className="sd-hs-dot" />
                </div>

                <div
                  className="sd-hotspot is-right"
                  style={{ top: "51%", left: "10%" }}
                  aria-hidden="true"
                >
                  <span className="sd-hs-pill">Formwork Contact Area (SFCA)</span>
                  <span className="sd-hs-stem" />
                  <span className="sd-hs-dot" />
                </div>

                <div
                  className="sd-hotspot"
                  style={{ top: "71%", right: "10%" }}
                  aria-hidden="true"
                >
                  <span className="sd-hs-pill">Rebar Laps &amp; Hooks (Tons)</span>
                  <span className="sd-hs-stem" />
                  <span className="sd-hs-dot" />
                </div>

                <div className="sd-scope-caption">
                  <span className="sd-scope-num">03</span>
                  <span>Concrete Estimating &amp; Takeoffs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Division 03 Technical Spec Strip */}
      <div className="td-specs-bar">
        <div className="sv2-wrap td-specs-grid">
          <div className="td-spec-item">
            <span className="td-spec-val">CSI Div 03</span>
            <span className="td-spec-lbl">Cast-in-Place, Formwork &amp; Rebar</span>
          </div>
          <div className="td-spec-item">
            <span className="td-spec-val">CY · SFCA · Tons</span>
            <span className="td-spec-lbl">Native Concrete &amp; Steel Units</span>
          </div>
          <div className="td-spec-item">
            <span className="td-spec-val">Net + Waste %</span>
            <span className="td-spec-lbl">Separate Editable Waste Column</span>
          </div>
          <div className="td-spec-item">
            <span className="td-spec-val">24–48 Hours</span>
            <span className="td-spec-lbl">2nd-Estimator Checked Delivery</span>
          </div>
        </div>
      </div>

      {/* 02. What our concrete estimating services cover (7 Scope Cards + Real Pour Photo) */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            What our concrete estimating{" "}
            <span data-accent className="sv2-accent">
              services cover
            </span>
          </ScrollFillText>
          <p className="sd-lead-sub">
            Every concrete element is broken out by CSI subdivision, mix
            strength, pour elevation, and structural detail — giving your crew
            and ready-mix supplier clean quantities you can verify at a glance.
          </p>

          <Reveal variant="card" staggerChildren className="td-cover-grid">
            {CONCRETE_COVERS.map((item) => (
              <article key={item.title} className="td-cover-card">
                <div className="td-cover-top">
                  <span className="td-cover-code">CSI {item.code}</span>
                  <span className="td-cover-num">{item.num}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}

            <div className="td-cover-photo-card img-zoom">
              <Image
                src="/images/concrete-pour-jobsite.jpg"
                alt="Commercial concrete slab pour with tied rebar mat and formwork"
                width={960}
                height={600}
                quality={78}
                sizes="(max-width: 1024px) 92vw, 760px"
                className="td-cover-photo-img"
              />
              <div className="td-cover-photo-cap">
                <strong>FIELD-READY QUANTITIES</strong> · READY-MIX VOLUME ·
                PUMPING · FORMWORK REUSE · REBAR TONNAGE
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03. How we measure concrete + Live Div 03 Sample Takeoff Preview */}
      <section id="sample-takeoff" className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            How we measure{" "}
            <span data-accent className="sv2-accent">
              concrete
            </span>
          </ScrollFillText>
          <p className="sd-lead-sub">
            We measure every structural element in the exact units concrete
            contractors, rebar fabricators, and ready-mix plants quote in.
          </p>

          <Reveal variant="fade-up" className="tr-matrix-wrap">
            <table className="tr-matrix">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Unit</th>
                  <th scope="col">How we measure it</th>
                </tr>
              </thead>
              <tbody>
                {MEASURE_ROWS.map((row) => (
                  <tr key={row.item}>
                    <th scope="row">{row.item}</th>
                    <td>
                      <strong>{row.unit}</strong>
                    </td>
                    <td>{row.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>

          {/* Real-Time-Style Concrete Takeoff Sheet Preview */}
          <Reveal variant="fade-up" className="td-sample-console">
            <div className="td-sample-head">
              <div className="td-sample-title">
                <span className="sd-live-dot" aria-hidden="true" />
                <span>ILLUSTRATIVE DIV 03 CONCRETE TAKEOFF BREAKDOWN (.XLSX)</span>
              </div>
              <span className="td-sample-badge">
                ELEMENT-BY-ELEMENT · EDITABLE FORMULAS
              </span>
            </div>

            <div className="td-sample-scroll">
              <table className="td-sample-table">
                <thead>
                  <tr>
                    <th scope="col">CSI Code</th>
                    <th scope="col">Concrete Element</th>
                    <th scope="col">Mix / Structural Spec</th>
                    <th scope="col">Net Qty</th>
                    <th scope="col">Waste Allowance</th>
                    <th scope="col">Paired Scope</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_TAKEOFF_LINES.map((line) => (
                    <tr key={line.element}>
                      <td className="is-mono">{line.csi}</td>
                      <td>{line.element}</td>
                      <td className="is-muted">{line.spec}</td>
                      <td className="is-num">{line.qty}</td>
                      <td className="is-muted">{line.waste}</td>
                      <td className="is-num">{line.extra}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="td-sample-foot">
              <span>
                <strong>READY-MIX SUMMARY:</strong> 671.1 CY NET + 39.6 CY
                SEPARATE WASTE · 24.85 TONS REBAR · 9,030 SFCA FORMS
              </span>
              <span>COLOR-CODED PDF MARKUPS INCLUDED</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 04. Details that change the price (Dark Architectural 2x2 Grid) */}
      <section className="sv2-sec is-dark">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap">
          <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
            Details that{" "}
            <span className="sv2-accent">change the price</span>
          </TextReveal>
          <p className="sv2-dark-copy" style={{ marginBottom: 32, maxWidth: "66ch" }}>
            A rough square-foot concrete guess misses the structural notes that
            drive your actual pour cost. These four checks protect your margin
            on every Division 03 bid.
          </p>

          <Reveal variant="card" staggerChildren className="td-details-grid">
            {PRICE_DETAILS.map((detail) => (
              <article key={detail.title} className="td-detail-card">
                <div className="td-detail-top">
                  <span className="td-detail-tag">{detail.tag}</span>
                </div>
                <h3>{detail.title}</h3>
                <p>{detail.description}</p>
              </article>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 05. Concrete projects we estimate (Real Foundation Photo + 5 Ruled Project Types) */}
      <section className="sv2-sec">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            Concrete projects we{" "}
            <span data-accent className="sv2-accent">
              estimate
            </span>
          </ScrollFillText>

          <div className="td-proj-layout">
            <div className="td-proj-photo img-zoom">
              <Image
                src="/images/trades/photos/02-concrete.jpg"
                alt="Commercial concrete foundation formwork and structural rebar reinforcement"
                width={900}
                height={700}
                quality={78}
                sizes="(max-width: 1024px) 92vw, 480px"
                className="td-cover-photo-img"
              />
              <div className="td-cover-photo-cap">
                <strong>RESIDENTIAL TO HEAVY INDUSTRIAL</strong> · ALL 50 STATES
              </div>
            </div>

            <Reveal variant="fade-up">
              <ul className="td-proj-list">
                {CONCRETE_PROJECTS.map((project) => (
                  <li key={project.num}>
                    <span className="td-proj-num">{project.num}</span>
                    <div>
                      <h3>{project.title}</h3>
                      <p>{project.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 06. How our concrete takeoff works (Same Pinned GSAP Workflow Graph — 5 Steps) */}
      <ProcessWorkflow
        id="how-concrete-takeoff-works"
        eyebrow="CONCRETE WORKFLOW"
        indexLabel="06 / DIV 03 PROCESS"
        heading="How our concrete"
        accentText="takeoff works"
        lead="Five disciplined steps from reading the structural general notes to double-checking cubic yards and rebar tonnage."
        ctaLabel="Get a Concrete Quote"
        ctaHref="#quote"
        steps={CONCRETE_WORKFLOW}
        barLabels={["SEND SET", "NOTES", "MEASURE", "FORM & BAR", "QA CHECK"]}
      />

      {/* 07. What you get with a concrete takeoff + Who uses our concrete estimates */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap">
          <ScrollFillText as="h2" className="sv2-h2">
            What you get with a{" "}
            <span data-accent className="sv2-accent">
              concrete takeoff
            </span>
          </ScrollFillText>

          <Reveal variant="fade-up" className="td-deliv-banner">
            <p>
              An Excel file with cubic yards, form area, and rebar tonnage for
              each element, with waste shown separately. Labor, material,
              equipment, and pumping are priced on their own lines if you order
              a full estimate. Marked-up plans show each footing, wall, and pour
              area by color.
            </p>
            <div className="td-deliv-pills">
              <span className="td-deliv-pill">
                <span>01</span> Editable Excel (.XLSX)
              </span>
              <span className="td-deliv-pill">
                <span>02</span> Color-Coded PDF Markups
              </span>
              <span className="td-deliv-pill">
                <span>03</span> Net Volume + Separate Waste %
              </span>
              <span className="td-deliv-pill">
                <span>04</span> Rebar Weight by Bar Size
              </span>
              <span className="td-deliv-pill">
                <span>05</span> Formwork SFCA by Element
              </span>
            </div>
          </Reveal>

          <ScrollFillText as="h2" className="sv2-h2">
            Who uses our{" "}
            <span data-accent className="sv2-accent">
              concrete estimates
            </span>
          </ScrollFillText>

          <Reveal variant="card" staggerChildren className="sv2-cols">
            {WHO_USES_CONCRETE.map((item) => (
              <div key={item.num} className="sv2-col">
                <span className="sv2-col-num">{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 08. What to send for a concrete takeoff + What affects the cost */}
      <section className="sv2-sec">
        <div className="sv2-wrap sv2-split is-even">
          <Reveal variant="fade-up">
            <ScrollFillText as="h2" className="sv2-h2">
              What to send for a{" "}
              <span data-accent className="sv2-accent">
                concrete takeoff
              </span>
            </ScrollFillText>
            <p className="sd-who-copy">
              Send the structural drawings with general notes and details, plus
              the architectural and civil sheets that show slab areas and site
              concrete. If you already have a ready-mix price or a preferred
              forming system, include it.
            </p>
            <ul className="sv2-ticks" style={{ marginTop: 24 }}>
              <li>
                <span className="sv2-tick-dot" aria-hidden="true">
                  <Check size={13} strokeWidth={3} />
                </span>
                <span>
                  Structural sheets, foundation plans, sections, and general
                  notes (PDF, DWG, or DXF)
                </span>
              </li>
              <li>
                <span className="sv2-tick-dot" aria-hidden="true">
                  <Check size={13} strokeWidth={3} />
                </span>
                <span>
                  Architectural &amp; civil plans showing slabs, curbs, pads,
                  and site concrete
                </span>
              </li>
              <li>
                <span className="sv2-tick-dot" aria-hidden="true">
                  <Check size={13} strokeWidth={3} />
                </span>
                <span>
                  Your ready-mix pricing, pump rates, or preferred forming
                  system (optional)
                </span>
              </li>
            </ul>
          </Reveal>

          <Reveal variant="fade-up" delay={0.08} className="sv2-cost-panel">
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              What affects the cost of a{" "}
              <span className="sv2-accent">concrete estimate</span>
            </TextReveal>
            <p>
              Every project receives a fixed quote after we review your
              structural set. Pricing is based on:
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

      {/* 09. Concrete estimating FAQs */}
      <section className="sv2-sec is-white">
        <div className="sv2-wrap sv2-split is-faq">
          <div className="sv2-stick">
            <ScrollFillText as="h2" className="sv2-h2">
              Concrete estimating{" "}
              <span data-accent className="sv2-accent">
                FAQs
              </span>
            </ScrollFillText>
          </div>
          <AboutFaqAccordion items={CONCRETE_FAQS} />
        </div>
      </section>

      {/* 10. Get your concrete counted (#quote) */}
      <section id="quote" className="sv2-sec is-dark sv2-quote-sec">
        <div className="sv2-grid-bg" aria-hidden="true" />
        <div className="sv2-wrap sv2-split">
          <div>
            <TextReveal as="h2" variant="lines" className="sv2-h2 is-dark">
              Get your concrete{" "}
              <span className="sv2-accent">counted</span>
            </TextReveal>
            <p className="sv2-dark-copy">
              Send the structural set and we&apos;ll reply with a fixed price
              and a delivery date.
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
            submitLabel="Get a Concrete Quote"
          />
        </div>
      </section>

      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Concrete Estimating Services & Concrete Takeoffs",
          serviceType: "CSI Division 03 Concrete Estimating and Quantity Takeoffs",
          provider: { "@id": `${business.url}/#organization` },
          areaServed: { "@type": "Country", name: "United States" },
          url: `${business.url}/services/concrete-estimating-services/`,
          description:
            "Concrete estimating services for footings, slabs, walls, columns, formwork, and rebar. Itemized in Excel with marked-up plans.",
        }}
      />
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: CONCRETE_FAQS.map(([question, answer]) => ({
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
