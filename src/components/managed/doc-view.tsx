import { createElement, type ComponentProps, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MagneticButton,
  Reveal,
  ScrollFillText,
  TextReveal,
} from "@/components/animation";
import { AboutFaqAccordion } from "@/components/about-interactive";
import { ProcessWorkflow } from "@/components/process-workflow";
import { ServicesQuoteForm } from "@/components/services-quote-form";
import { Breadcrumbs } from "@/lib/seo";
import type { PageDoc, PageNode } from "@/lib/pages/doc";
import { ICONS } from "@/lib/pages/icons";

const WRAP = { TextReveal, ScrollFillText, Reveal } as const;

function render(node: PageNode, key: number): ReactNode {
  if (typeof node === "string") return node;
  // Props were validated by sanitizeDoc() before they were stored.
  const { t, p = {} } = node;
  const kids = node.c?.map(render);

  switch (t) {
    case "Image": {
      const { alt, ...img } = p as unknown as ComponentProps<typeof Image>;
      return <Image key={key} alt={alt} {...img} />;
    }
    case "Icon": {
      const Icon = ICONS[p.name as string];
      return Icon ? (
        <Icon
          key={key}
          size={p.size as number}
          strokeWidth={p.strokeWidth as number}
          aria-hidden="true"
        />
      ) : null;
    }
    case "Breadcrumbs":
      return <Breadcrumbs key={key} {...(p as ComponentProps<typeof Breadcrumbs>)} />;
    case "Faq":
      return <AboutFaqAccordion key={key} {...(p as ComponentProps<typeof AboutFaqAccordion>)} />;
    case "Workflow":
      return <ProcessWorkflow key={key} {...(p as ComponentProps<typeof ProcessWorkflow>)} />;
    case "QuoteForm":
      return <ServicesQuoteForm key={key} {...(p as ComponentProps<typeof ServicesQuoteForm>)} />;
    case "MagneticButton":
      return (
        <MagneticButton key={key} fill={p.fill as "dark" | "accent"}>
          {kids}
        </MagneticButton>
      );
    case "TextReveal":
    case "ScrollFillText":
    case "Reveal":
      return createElement(WRAP[t] as typeof Reveal, { key, ...p }, ...(kids ?? []));
    case "a": {
      const href = p.href as string | undefined;
      const Tag = href?.startsWith("/") && !href.startsWith("/media/") ? Link : "a";
      return createElement(Tag as "a", { key, ...p }, ...(kids ?? []));
    }
    default:
      return createElement(t, { key, ...p }, ...(kids ?? []));
  }
}

export function DocView({ doc }: { doc: PageDoc }) {
  const nodes = doc.nodes.map(render);
  return doc.cls ? <div className={doc.cls}>{nodes}</div> : <>{nodes}</>;
}
