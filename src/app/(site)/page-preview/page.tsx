import "@/components/managed/styles";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocView } from "@/components/managed/doc-view";
import { requirePermission } from "@/lib/auth";
import { getPage } from "@/lib/pages/store";

export const metadata: Metadata = {
  title: "Draft preview",
  robots: { index: false, follow: false },
};

/** The saved draft with the real header, footer and animations. Staff only. */
export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ path?: string }>;
}) {
  await requirePermission("pages.edit");
  const page = await getPage(String((await searchParams).path ?? ""));
  if (!page) notFound();
  return <DocView doc={page.draft} />;
}
