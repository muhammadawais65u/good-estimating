import "server-only";
import { isValidElement, type ReactElement } from "react";
import type { Metadata } from "next";
import ServicesPage, { metadata as services } from "@/app/(site)/services/original";
import BidPage, { metadata as bid } from "@/app/(site)/services/construction-bid-estimating-services/original";
import ConcretePage, { metadata as concrete } from "@/app/(site)/services/concrete-estimating-services/original";
import TradesPage, { metadata as trades } from "@/app/(site)/trades/original";
import MechanicalPage, { metadata as mechanical } from "@/app/(site)/mechanical-estimating-services/original";
import { sanitizeDoc, type PageDoc } from "./doc";
import { nodesFromReact } from "./from-react";

export type Builtin = {
  path: string;
  name: string;
  group: "service" | "trade";
  Original: () => ReactElement;
  metadata: Metadata;
};

/** Hand-coded pages that the dashboard can edit. */
export const BUILTINS: readonly Builtin[] = [
  { path: "/services/", name: "Services (list page)", group: "service", Original: ServicesPage, metadata: services },
  { path: "/services/construction-bid-estimating-services/", name: "Construction Bid Estimating", group: "service", Original: BidPage, metadata: bid },
  { path: "/trades/", name: "Trades (list page)", group: "trade", Original: TradesPage, metadata: trades },
  { path: "/services/concrete-estimating-services/", name: "Concrete", group: "trade", Original: ConcretePage, metadata: concrete },
  { path: "/mechanical-estimating-services/", name: "HVAC & Mechanical", group: "trade", Original: MechanicalPage, metadata: mechanical },
];

export const findBuiltin = (path: string) => BUILTINS.find((b) => b.path === path);

/** The original design of a built-in page as editable content. */
export function builtinDoc({ Original, metadata }: Builtin): PageDoc {
  const root = Original();
  let nodes = nodesFromReact(root);
  let cls = "";
  // Most pages have one wrapper <div>; its children are the page sections.
  if (isValidElement(root) && root.type === "div" && nodes.length === 1) {
    const only = nodes[0];
    if (typeof only !== "string") {
      cls = String(only.p?.className ?? "");
      nodes = only.c ?? [];
    }
  }
  return sanitizeDoc({
    cls,
    nodes,
    seo: { title: metadata.title, description: metadata.description },
  });
}
