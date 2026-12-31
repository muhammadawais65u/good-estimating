"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Upload,
} from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animation/gsap";
import { MOTION_OK_QUERY } from "@/lib/animation/config";
import { MagneticButton } from "@/components/animation";

export interface WorkflowStep {
  num: string;
  tag: string;
  title: string;
  description: string;
  metric: string;
  percent: number;
  icon: "upload" | "review" | "calc" | "deliver";
  bars: readonly number[];
}

export interface ProcessWorkflowProps {
  id?: string;
  eyebrow?: string;
  indexLabel?: string;
  heading?: string;
  accentText?: string;
  lead?: string;
  ctaLabel?: string;
  ctaHref?: string;
  steps?: readonly WorkflowStep[];
  barLabels?: readonly string[];
  footnote?: string;
}

const DEFAULT_WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    num: "01",
    tag: "STEP 01",
    title: "Submit Your Project Drawings",
    description:
      "Share your construction drawings, specifications, project details, and required estimating scope with our team.",
    metric: "PDF · DWG · DXF · SPECS",
    percent: 25,
    icon: "upload",
    bars: [90, 42, 24, 18],
  },
  {
    num: "02",
    tag: "STEP 02",
    title: "Project Review and Assessment",
    description:
      "We review the submitted documentation to understand the project requirements, identify relevant construction components, and determine the estimating scope.",
    metric: "SCOPE · TRADES · ADDENDA",
    percent: 50,
    icon: "review",
    bars: [92, 86, 44, 26],
  },
  {
    num: "03",
    tag: "STEP 03",
    title: "Quantity Calculations and Cost Estimation",
    description:
      "We organize the required material quantities, measurements, and applicable cost components according to the agreed project scope.",
    metric: "CSI TAKEOFF · MATERIAL · LABOR",
    percent: 75,
    icon: "calc",
    bars: [95, 88, 92, 54],
  },
  {
    num: "04",
    tag: "STEP 04",
    title: "Estimate Preparation and Delivery",
    description:
      "Your estimating documentation is organized into the agreed deliverable format and shared for your review.",
    metric: "2ND QA REVIEW · EXCEL + PDF",
    percent: 100,
    icon: "deliver",
    bars: [100, 96, 98, 100],
  },
];

const DEFAULT_BAR_LABELS_5 = [
  "UPLOAD",
  "QUOTE",
  "MEASURE",
  "QA CHECK",
  "DELIVER",
] as const;
const DEFAULT_BAR_LABELS_4 = ["INTAKE", "REVIEW", "TAKEOFF", "DELIVERY"] as const;
const DEFAULT_BAR_LABELS_3 = ["PLANS", "QUOTE", "DELIVERY"] as const;

const NODES_5 = [
  { cx: 40, cy: 136, label: "01" },
  { cx: 125, cy: 112, label: "02" },
  { cx: 210, cy: 86, label: "03" },
  { cx: 295, cy: 60, label: "04" },
  { cx: 380, cy: 34, label: "05" },
] as const;

const NODES_4 = [
  { cx: 48, cy: 134, label: "01" },
  { cx: 162, cy: 98, label: "02" },
  { cx: 276, cy: 64, label: "03" },
  { cx: 372, cy: 34, label: "04" },
] as const;

const NODES_3 = [
  { cx: 56, cy: 134, label: "01" },
  { cx: 210, cy: 86, label: "02" },
  { cx: 364, cy: 34, label: "03" },
] as const;

const PATH_5 =
  "M 40 136 C 82 136, 92 112, 125 112 C 160 112, 175 86, 210 86 C 245 86, 260 60, 295 60 C 330 60, 348 34, 380 34";
const PATH_4 =
  "M 48 134 C 102 134, 114 98, 162 98 C 212 98, 224 64, 276 64 C 324 64, 336 34, 372 34";
const PATH_3 =
  "M 56 134 C 122 134, 144 86, 210 86 C 276 86, 298 34, 364 34";

function StepIcon({ name }: { name: WorkflowStep["icon"] }) {
  switch (name) {
    case "upload":
      return <Upload size={17} strokeWidth={2.1} aria-hidden="true" />;
    case "review":
      return <ClipboardCheck size={17} strokeWidth={2.1} aria-hidden="true" />;
    case "calc":
      return <Calculator size={17} strokeWidth={2.1} aria-hidden="true" />;
    case "deliver":
      return <CheckCircle2 size={17} strokeWidth={2.1} aria-hidden="true" />;
  }
}

export function ProcessWorkflow({
  id = "process",
  eyebrow = "STRUCTURED WORKFLOW",
  indexLabel = "07 / HOW IT WORKS",
  heading = "Our Construction",
  accentText = "Estimating Process",
  lead = "We follow a structured process to organize project information and prepare estimating deliverables.",
  ctaLabel = "Get an Estimate",
  ctaHref = "/get-a-quote/",
  steps = DEFAULT_WORKFLOW_STEPS,
  barLabels,
  footnote,
}: ProcessWorkflowProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLDivElement>(null);
  const graphLineRef = useRef<SVGPathElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = steps.length;
  const maxStepIdx = total - 1;
  const isThree = total === 3;
  const isFive = total === 5;
  const graphPath = isFive ? PATH_5 : isThree ? PATH_3 : PATH_4;
  const graphNodes = isFive ? NODES_5 : isThree ? NODES_3 : NODES_4;
  const resolvedBarLabels =
    barLabels ??
    (isFive
      ? DEFAULT_BAR_LABELS_5
      : isThree
        ? DEFAULT_BAR_LABELS_3
        : DEFAULT_BAR_LABELS_4);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinStage = pinStageRef.current;
      const railFill = railFillRef.current;
      const graphLine = graphLineRef.current;
      if (!section || !pinStage) return;

      const mm = gsap.matchMedia();

      // Desktop (>= 961px) + motion allowed: pin .proc-split (below header) so graph + all steps stay fully visible
      mm.add(`(min-width: 961px) and ${MOTION_OK_QUERY}`, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinStage,
            start: "top 90px",
            end: () =>
              `+=${Math.round(window.innerHeight * (isFive ? 1.7 : isThree ? 1.15 : 1.45))}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const nextIdx = Math.min(
                maxStepIdx,
                Math.max(0, Math.floor(self.progress * total)),
              );
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          },
        });

        pinTriggerRef.current = tl.scrollTrigger ?? null;

        if (railFill) {
          tl.fromTo(
            railFill,
            { scaleY: 1 / total },
            { scaleY: 1, ease: "none", duration: 1 },
            0,
          );
        }

        if (graphLine) {
          const totalLen = graphLine.getTotalLength();
          gsap.set(graphLine, {
            strokeDasharray: totalLen,
            strokeDashoffset: totalLen * 0.85,
          });
          tl.to(
            graphLine,
            { strokeDashoffset: 0, ease: "none", duration: 1 },
            0,
          );
        }

        return () => {
          pinTriggerRef.current = null;
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      // Tablet/Mobile (<= 960px): lightweight non-pinned active step highlight
      mm.add("(max-width: 960px)", () => {
        const triggers: ScrollTrigger[] = [];
        cardRefs.current.forEach((card, idx) => {
          if (!card) return;
          triggers.push(
            ScrollTrigger.create({
              trigger: card,
              start: "top 68%",
              end: "bottom 36%",
              onEnter: () => setActiveIndex(idx),
              onEnterBack: () => setActiveIndex(idx),
            }),
          );
        });
        return () => {
          triggers.forEach((t) => t.kill());
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [total, isThree, maxStepIdx] },
  );

  const activeStep = steps[activeIndex] ?? steps[0];

  function jumpToStep(idx: number) {
    setActiveIndex(idx);
    const st = pinTriggerRef.current;
    if (st) {
      const targetProgress = Math.min(0.98, (idx + 0.15) / total);
      const targetY = st.start + targetProgress * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
      return;
    }
    cardRefs.current[idx]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  return (
    <section
      ref={sectionRef}
      id={id}
      className="proc-section"
      aria-labelledby={`${id}-heading`}
    >
      <div className="proc-grid-bg" aria-hidden="true" />

      <div className="proc-container">
        {/* Compact Header + Get an Estimate CTA */}
        <div className="proc-header">
          <div className="proc-header-left">
            <div className="proc-eyebrow-row">
              <span className="proc-pill-badge">{eyebrow}</span>
              {indexLabel && (
                <span className="proc-section-index">{indexLabel}</span>
              )}
            </div>
            <h2 id={`${id}-heading`} className="proc-heading">
              {heading}{" "}
              {accentText && <span className="proc-accent">{accentText}</span>}
            </h2>
            {lead && <p className="proc-lead">{lead}</p>}
          </div>

          <div className="proc-header-cta">
            <MagneticButton fill="dark">
              <Link className="proc-cta-primary" href={ctaHref}>
                <span>{ctaLabel}</span>
                <span className="proc-cta-circle" aria-hidden="true">
                  <ArrowUpRight size={17} strokeWidth={2.4} />
                </span>
              </Link>
            </MagneticButton>
          </div>
        </div>

        {/* 2-Column Pinned Interactive Workflow: Left Animated Graph + Right Steps */}
        <div ref={pinStageRef} className="proc-split">
          {/* Left Animated Workflow Graph Console */}
          <div className="proc-graph-col">
            <div className="proc-console">
              <div className="proc-console-top">
                <div className="proc-console-status">
                  <span className="proc-live-dot" aria-hidden="true" />
                  <span>WORKFLOW GRAPH</span>
                </div>
                <span className="proc-console-pct">
                  {activeStep.tag} · {activeStep.percent}%
                </span>
              </div>

              {/* Animated SVG Step Progression Graph */}
              <div className="proc-svg-wrap" aria-hidden="true">
                <svg viewBox="0 0 420 176" fill="none" className="proc-svg">
                  <g stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1">
                    <line x1="20" y1="36" x2="400" y2="36" />
                    <line x1="20" y1="76" x2="400" y2="76" />
                    <line x1="20" y1="116" x2="400" y2="116" />
                    <line x1="20" y1="152" x2="400" y2="152" />
                  </g>

                  <path
                    d={graphPath}
                    stroke="#ffffff"
                    strokeOpacity="0.16"
                    strokeWidth="2.5"
                    strokeDasharray="5 5"
                  />

                  <path
                    ref={graphLineRef}
                    d={graphPath}
                    stroke="#ff641e"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {graphNodes.map((node, i) => {
                    const reached = i <= activeIndex;
                    const current = i === activeIndex;
                    return (
                      <g key={node.label}>
                        {current && (
                          <circle
                            cx={node.cx}
                            cy={node.cy}
                            r="15"
                            fill="#ff641e"
                            fillOpacity="0.22"
                          />
                        )}
                        <circle
                          cx={node.cx}
                          cy={node.cy}
                          r={current ? "8" : "6"}
                          fill={reached ? "#ff641e" : "#1c2026"}
                          stroke={reached ? "#ffffff" : "#444a52"}
                          strokeWidth="2"
                        />
                        <text
                          x={node.cx}
                          y="168"
                          textAnchor="middle"
                          fill={current ? "#ff641e" : "#9a9a94"}
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                          fontWeight="600"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Dynamic Live Stage Telemetry Bars */}
              <div
                className="proc-stage-bars"
                style={{
                  gridTemplateColumns: `repeat(${resolvedBarLabels.length}, 1fr)`,
                }}
                aria-hidden="true"
              >
                {resolvedBarLabels.map((lbl, i) => (
                  <div key={lbl} className="proc-bar-col">
                    <div className="proc-bar-track">
                      <span
                        className={`proc-bar-fill${
                          i <= activeIndex ? " is-lit" : ""
                        }`}
                        style={{ height: `${activeStep.bars[i] ?? 100}%` }}
                      />
                    </div>
                    <span className="proc-bar-lbl">{lbl}</span>
                  </div>
                ))}
              </div>

              {/* Live Active Step Summary Readout */}
              <div key={activeStep.num} className="proc-console-readout">
                <div className="proc-readout-head">
                  <span className="proc-step-pill">{activeStep.tag}</span>
                  <span className="proc-readout-meta">{activeStep.metric}</span>
                </div>
                <h3>{activeStep.title}</h3>
                <p>{activeStep.description}</p>
              </div>
            </div>
          </div>

          {/* Right Compact Vertical Steps with Scrubbed Progress Rail */}
          <div className="proc-steps-col">
            <div className="proc-rail" aria-hidden="true">
              <div ref={railFillRef} className="proc-rail-fill" />
            </div>

            <ol className="proc-steps-list">
              {steps.map((step, idx) => {
                const isActive = activeIndex === idx;
                const isDone = idx < activeIndex;
                return (
                  <li key={step.num}>
                    <article
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      className={`proc-card${isActive ? " is-active" : ""}${
                        isDone ? " is-done" : ""
                      }`}
                      onClick={() => jumpToStep(idx)}
                    >
                      <div className="proc-card-top">
                        <span className="proc-step-pill">{step.tag}</span>
                        <span className="proc-card-icon">
                          <StepIcon name={step.icon} />
                        </span>
                      </div>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </article>
                  </li>
                );
              })}
            </ol>

            {footnote && <p className="proc-footnote">{footnote}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
