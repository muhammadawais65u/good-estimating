import { createElement, type ReactNode } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import type { PageNode, Props } from "@/lib/pages/doc";
import { ICONS } from "@/lib/pages/icons";

/**
 * The page as plain HTML for the editor: same classes as the live site, no
 * animations. `data-n` keeps what lib/pages/dom.ts needs to read it back.
 */
const mark = (t: string, p: Props) => ({ "data-n": JSON.stringify({ t, p }) });
type Step = Record<"tag" | "title" | "description" | "metric", string>;

function view(node: PageNode, key: number): ReactNode {
  if (typeof node === "string") return node;
  const { t, p = {} } = node;
  const kids = node.c?.map(view) ?? [];

  switch (t) {
    case "Image":
      return (
        // eslint-disable-next-line @next/next/no-img-element -- static editor markup
        <img
          key={key}
          {...mark(t, p)}
          src={p.src as string}
          alt={p.alt as string}
          width={p.width as number}
          height={p.height as number}
          className={p.className as string}
          draggable={false}
        />
      );
    case "Icon": {
      const Icon = ICONS[p.name as string];
      return <Icon key={key} {...mark(t, p)} size={p.size as number} strokeWidth={p.strokeWidth as number} />;
    }
    case "Breadcrumbs": {
      const parent = p.parent as { label: string } | undefined;
      return (
        <nav key={key} className="breadcrumbs" {...mark(t, p)}>
          <span data-lock="">Home /{parent ? ` ${parent.label} /` : ""}</span>
          <span data-f="label">{p.label as string}</span>
        </nav>
      );
    }
    case "Faq":
      return (
        <div key={key} className="ab-faq-list" {...mark(t, {})}>
          {(p.items as [string, string][]).map(([q, a], i) => (
            <div key={i} className="ab-faq-item is-open" data-item="{}">
              <h3 className="ab-faq-q-wrap">
                <span className="ab-faq-trigger">
                  <span className="ab-faq-num" data-lock="" data-num="">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ab-faq-q-text" data-f="q">{q}</span>
                  <span className="ab-faq-plus" data-lock=""><Plus size={16} /></span>
                </span>
              </h3>
              <div className="ab-faq-panel">
                <div className="ab-faq-panel-inner"><p data-f="a">{a}</p></div>
              </div>
            </div>
          ))}
        </div>
      );
    case "Workflow": {
      const f = (k: string) => (p[k] as string) ?? "";
      const bars = p.barLabels as string[];
      return (
        <section key={key} className="proc-section" {...mark(t, p)}>
          <div className="proc-container">
            <div className="proc-header">
              <div className="proc-header-left">
                <div className="proc-eyebrow-row">
                  <span className="proc-pill-badge" data-f="eyebrow">{f("eyebrow")}</span>
                  <span className="proc-section-index" data-f="indexLabel">{f("indexLabel")}</span>
                </div>
                <h2 className="proc-heading">
                  <span data-f="heading">{f("heading")}</span>{" "}
                  <span className="proc-accent" data-f="accentText">{f("accentText")}</span>
                </h2>
                <p className="proc-lead" data-f="lead">{f("lead")}</p>
              </div>
              <div className="proc-header-cta">
                <a className="proc-cta-primary" href={f("ctaHref")}>
                  <span data-f="ctaLabel">{f("ctaLabel")}</span>
                  <span className="proc-cta-circle" data-lock=""><ArrowUpRight size={17} /></span>
                </a>
              </div>
            </div>
            <div className="pe-steps">
              {(p.steps as Step[]).map((s, i) => (
                <article key={i} className="proc-card is-active" data-item={JSON.stringify(s)}>
                  <div className="proc-card-top">
                    <span className="proc-step-pill" data-f="tag">{s.tag}</span>
                  </div>
                  <h3 data-f="title">{s.title}</h3>
                  <p data-f="description">{s.description}</p>
                  <small data-lock="">Graph label: </small>
                  <small data-f="bar">{bars[i]}</small>
                  <br />
                  <small data-lock="">Graph note: </small>
                  <small data-f="metric">{s.metric}</small>
                </article>
              ))}
            </div>
            <p className="proc-footnote" data-f="footnote">{f("footnote")}</p>
          </div>
        </section>
      );
    }
    case "QuoteForm":
      return (
        <div key={key} className="pe-form" {...mark(t, p)}>
          <strong data-lock="">Quote form</strong>
          <p data-lock="">Visitors see the full form here. You can change the button text:</p>
          <span className="sv2-btn" data-f="submitLabel">{p.submitLabel as string}</span>
        </div>
      );
    case "MagneticButton":
      return <span key={key} className="mag-btn-host" {...mark(t, p)}>{kids}</span>;
    case "TextReveal":
    case "ScrollFillText":
    case "Reveal": {
      const { as = "div", variant, staggerChildren, scroll, delay, ...rest } = p;
      return createElement(
        as as string,
        { key, ...rest, ...mark(t, { variant, staggerChildren, scroll, delay }) },
        ...kids,
      );
    }
    default:
      return createElement(t, { key, ...p }, ...kids);
  }
}

export function EditView({ nodes }: { nodes: PageNode[] }) {
  return <>{nodes.map(view)}</>;
}
