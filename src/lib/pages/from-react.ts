import "server-only";
import { Fragment, isValidElement, type ReactNode } from "react";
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
import { Breadcrumbs, JsonLd } from "@/lib/seo";
import type { PageNode, Props } from "./doc";
import { ICONS } from "./icons";

const COMPONENTS = new Map<unknown, string>([
  [Image, "Image"],
  [Link, "a"],
  [MagneticButton, "MagneticButton"],
  [Reveal, "Reveal"],
  [ScrollFillText, "ScrollFillText"],
  [TextReveal, "TextReveal"],
  [AboutFaqAccordion, "Faq"],
  [ProcessWorkflow, "Workflow"],
  [ServicesQuoteForm, "QuoteForm"],
  [Breadcrumbs, "Breadcrumbs"],
]);
const ICON_BY_TYPE = new Map<unknown, string>(
  Object.entries(ICONS).map(([name, icon]) => [icon, name]),
);

/**
 * Turns the JSX of a hand-coded page into editable content, so the editor can
 * open the existing design without anyone re-entering it.
 */
export function nodesFromReact(node: ReactNode): PageNode[] {
  if (node === null || node === undefined || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(nodesFromReact);
  if (!isValidElement<Props & { children?: ReactNode }>(node)) return [];

  const { type, props } = node;
  const { children, ...rest } = props;
  if (type === Fragment) return nodesFromReact(children);
  if (type === JsonLd) return []; // rebuilt when the page is shown

  const icon = ICON_BY_TYPE.get(type);
  if (icon) return [{ t: "Icon", p: { ...rest, name: icon } }];

  const name = typeof type === "string" ? type : COMPONENTS.get(type);
  if (name) return [{ t: name, p: rest, c: nodesFromReact(children) }];

  // A server component such as <ServicePage>: expand it.
  if (typeof type === "function") {
    return nodesFromReact((type as (p: Props) => ReactNode)(props));
  }
  return [];
}
