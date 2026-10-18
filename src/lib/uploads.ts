import path from "path";
import { writeFile, unlink } from "fs/promises";

// Deliberately OUTSIDE public/: `next start` snapshots public/ at boot, so files
// written there after startup 404 until the process restarts -- which also makes
// next/image return "isn't a valid image" for them.
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// File ko uploads/ mein unique naam se save karke public URL (/uploads/...) return karta hai
export async function saveUpload(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
  const filename = `${uniqueSuffix}-${file.name.replace(/\s+/g, "_")}`;

  await writeFile(path.join(UPLOAD_DIR, filename), buffer);

  return `/uploads/${filename}`;
}

// Sirf apni /uploads/ wali file delete karta hai -- purane Cloudinary URLs ko chhod deta hai
export async function deleteUpload(imageUrl: string | null | undefined) {
  if (!imageUrl || !imageUrl.startsWith("/uploads/")) return;
  try {
    await unlink(path.join(UPLOAD_DIR, path.basename(imageUrl)));
  } catch {
    // File pehle se hi missing ho sakti hai
  }
}
