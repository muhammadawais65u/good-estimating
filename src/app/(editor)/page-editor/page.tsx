import "@/components/managed/styles";
import "./editor.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { BUILTINS, builtinDoc, findBuiltin } from "@/lib/pages/registry";
import { getPage, listPages } from "@/lib/pages/store";
import { PageEditor } from "./editor";

export const metadata: Metadata = {
  title: "Edit page",
  robots: { index: false, follow: false },
};

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ path?: string }>;
}) {
  await requirePermission("pages.edit");
  const path = String((await searchParams).path ?? "");
  const pages = await listPages();
  const row = pages && (await getPage(path));
  const builtin = findBuiltin(path);
  if (!row && !builtin) notFound();

  return (
    <PageEditor
      key={path}
      path={path}
      name={row?.name ?? builtin!.name}
      rev={row?.rev ?? 0}
      live={Boolean(builtin || row?.published)}
      doc={row?.draft ?? builtinDoc(builtin!)}
      links={[
        ...new Set([
          "#quote",
          "/get-a-quote/",
          "/contact/",
          "/about/",
          ...BUILTINS.map((b) => b.path),
          ...(pages ?? []).filter((p) => p.live).map((p) => p.path),
        ]),
      ]}
    />
  );
}
