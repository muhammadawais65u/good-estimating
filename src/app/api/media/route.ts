import { can } from "@/lib/permissions";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024; // Netlify functions accept about 6 MB

/** File type from the content itself; the browser's claim is not trusted. SVG is refused (it can hold scripts). */
function sniff(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "image/png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

async function editor() {
  return can((await requireUser()).role, "pages.edit");
}

export async function GET() {
  if (!(await editor())) return Response.json({ error: "Not allowed." }, { status: 403 });
  const rows = await db()<{ id: string; name: string; width: number; height: number }[]>`
    select id, name, width, height from site_media order by created_at desc limit 60
  `;
  return Response.json(rows.map(({ id, ...r }) => ({ ...r, src: `/media/${id}/` })));
}

export async function POST(request: Request) {
  if (!(await editor())) return Response.json({ error: "Not allowed." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 10_000) {
    return Response.json({ error: "The photo is too large (4 MB at most)." }, { status: 413 });
  }
  const form = await request.formData();
  const file = form.get("file");
  const dim = (k: string) => Math.min(10000, Math.max(1, Math.round(Number(form.get(k))) || 1));
  if (!(file instanceof File) || file.size > MAX_BYTES) {
    return Response.json({ error: "The photo is too large (4 MB at most)." }, { status: 413 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) return Response.json({ error: "Use a JPG, PNG or WebP photo." }, { status: 415 });

  const width = dim("width");
  const height = dim("height");
  const [row] = await db()<{ id: string }[]>`
    insert into site_media (name, mime, width, height, bytes)
    values (${file.name.slice(0, 200)}, ${mime}, ${width}, ${height}, ${bytes})
    returning id
  `;
  return Response.json({ src: `/media/${row.id}/`, name: file.name, width, height });
}
