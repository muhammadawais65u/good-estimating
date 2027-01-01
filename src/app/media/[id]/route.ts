import { db } from "@/lib/db";

/** Public photo uploads. Each id is written once, so it can be cached forever. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) {
    return new Response("Not found", { status: 404 });
  }
  const [row] = await db()<{ mime: string; bytes: Buffer }[]>`
    select mime, bytes from site_media where id = ${id}
  `;
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
