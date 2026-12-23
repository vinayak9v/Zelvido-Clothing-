import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { UPLOAD_DIR } from "../../../../../lib/uploads";
import { writeFile } from "fs/promises";
import path from "path";
import { ok, fail } from "../../../../../lib/utils";

// GET /api/admin/trending -- admin list (same data as public route)
export async function GET() {
  try {
    const [images]: any = await db.query(
      `SELECT id, imageUrl, sortOrder FROM trendingimage ORDER BY sortOrder ASC, id ASC`
    );

    return ok(images);
  } catch (error: any) {
    return fail(error.message);
  }
}

// POST /api/admin/trending -- naya trending image upload karein
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file || typeof file !== "object" || file.size === 0) {
      return fail("Image file is required");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const filename = `${uniqueSuffix}-${file.name.replace(/\s+/g, "_")}`;
    const filePath = path.join(UPLOAD_DIR, filename);

    await writeFile(filePath, buffer);

    const imageUrl = `/uploads/${filename}`;

    const [maxSortRows]: any = await db.query(
      `SELECT COALESCE(MAX(sortOrder), -1) AS maxSort FROM trendingimage`
    );
    const maxSort = maxSortRows[0].maxSort;

    const [result]: any = await db.query(
      `INSERT INTO trendingimage (imageUrl, sortOrder) VALUES (?, ?)`,
      [imageUrl, maxSort + 1]
    );

    return ok({ id: result.insertId, imageUrl, sortOrder: maxSort + 1 }, 201);
  } catch (error: any) {
    return fail(error.message);
  }
}
