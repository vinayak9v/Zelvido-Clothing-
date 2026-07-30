import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR } from "../../../lib/uploads";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

// nginx serves /uploads/ straight off disk for browsers; this route exists so
// next/image's optimizer -- which resolves a relative src against the Next
// server itself, never through nginx -- can read them too.
export async function GET(
  _req: Request,
  ctx: { params: Promise<{ file: string[] }> }
) {
  const { file } = await ctx.params;
  const filePath = path.join(UPLOAD_DIR, ...file);
  const type = TYPES[path.extname(filePath).toLowerCase()];

  if (!filePath.startsWith(UPLOAD_DIR + path.sep) || !type) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const buf = await readFile(filePath);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
