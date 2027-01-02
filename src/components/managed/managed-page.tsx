import "./styles";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { business } from "@/content/business";
import { collectFaqs, type PageDoc } from "@/lib/pages/doc";
import { findBuiltin } from "@/lib/pages/registry";
import { getPublished } from "@/lib/pages/store";
import { JsonLd, pageMetadata } from "@/lib/seo";
import { DocView } from "./doc-view";

export async function managedMetadata(path: string): Promise<Metadata> {
  const builtin = findBuiltin(path);
  const doc = await getPublished(path);
  if (!doc) return builtin?.metadata ?? {};
  return {
    ...builtin?.metadata,
    ...pageMetadata(doc.seo.title, doc.seo.description, path),
  };
}

/** The hand-written Service structured data of a built-in page, if any. */
function originalServiceLd(path: string): Record<string, unknown> | undefined {
  const root = findBuiltin(path)?.Original();
  if (!isValidElement<{ children?: ReactNode }>(root)) return undefined;
  const kids = Array.isArray(root.props.children) ? root.props.children : [];
  return kids
    .filter((k): k is ReactElement<{ value: Record<string, unknown> }> =>
      isValidElement(k) && k.type === JsonLd)
    .map((k) => k.props.value)
    .find((v) => v["@type"] === "Service");
}

function StructuredData({ doc, path }: { doc: PageDoc; path: string }) {
  const faqs = collectFaqs(doc.nodes);
  return (
    <>
      <JsonLd
        value={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: doc.seo.title.split("|")[0].trim(),
          serviceType: "Construction Estimating and Quantity Takeoffs",
          provider: { "@id": `${business.url}/#organization` },
          areaServed: { "@type": "Country", name: "United States" },
          url: business.url + path,
          ...originalServiceLd(path),
          description: doc.seo.description,
        }}
      />
      {faqs.length > 0 && (
        <JsonLd
          value={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          }}
        />
      )}
    </>
  );
}

/** Published dashboard content, else the original design, else 404. */
export async function ManagedPage({ path }: { path: string }) {
  const doc = await getPublished(path);
  if (doc) {
    return (
      <>
        <DocView doc={doc} />
        <StructuredData doc={doc} path={path} />
      </>
    );
  }
  const builtin = findBuiltin(path);
  if (!builtin) notFound();
  return <builtin.Original />;
}
