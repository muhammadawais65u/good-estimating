"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { MagneticButton, ScrollFillText } from "@/components/animation";
import { homepageFaqs } from "@/content/homepage";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggle(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <section id="faq" className="faq-wrap" aria-labelledby="faq-heading">
      <div className="faq-container faq-grid">
        {/* Left Sticky Intro */}
        <div className="faq-left">
          <div className="faq-eyebrow-row">
            <span className="about-pill-badge">FAQ</span>
            <span className="about-section-index">12 / COMMON QUESTIONS</span>
          </div>

          <ScrollFillText as="h2" id="faq-heading" className="faq-heading">
            Construction estimating{" "}
            <span data-accent className="about-heading-accent">
              FAQs
            </span>
          </ScrollFillText>

          <p className="faq-lead">
            Can’t find your answer? Send us a message and an estimator will get
            back to you.
          </p>

          <div className="faq-cta">
            <MagneticButton fill="accent">
              <Link className="about-cta-btn" href="/contact/">
                <span>Send Us a Message</span>
                <span className="about-cta-circle" aria-hidden="true">
                  <ArrowUpRight size={17} strokeWidth={2.4} />
                </span>
              </Link>
            </MagneticButton>
          </div>
        </div>

        {/* Right Single-Open Accordion */}
        <div className="faq-accordion">
          {homepageFaqs.map(([question, answer], index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-btn-${index}`;
            return (
              <div
                key={question}
                className={`faq-item${isOpen ? " is-open" : ""}`}
              >
                <h3 className="faq-q-wrap">
                  <button
                    id={buttonId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                  >
                    <span className="faq-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="faq-q-text">{question}</span>
                    <span className="faq-plus" aria-hidden="true">
                      <Plus size={16} strokeWidth={2.4} />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="faq-panel"
                >
                  <div className="faq-panel-inner">
                    <p>{answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
