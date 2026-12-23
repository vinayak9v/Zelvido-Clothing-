// app/api/admin/categories/route.ts

import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { ok, fail, parsePagination, paginated } from "../../../../../lib/utils";
import { saveUpload } from "../../../../../lib/uploads";

// POST /api/admin/categories (multipart: name, image?)
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get("name")?.toString();
    const file = formData.get("image") as File | null;

    if (!name?.trim()) {
      return fail("Category name is required");
    }

    const [existing]: any = await db.query(
      "SELECT id FROM category WHERE name = ?",
      [name.trim()]
    );

    if (existing.length > 0) {
      return fail("Category with this name already exists");
    }

    // Image server ke uploads/ folder mein save karein
    const imageUrl =
      file && typeof file === "object" && file.size > 0
        ? await saveUpload(file)
        : null;

    const [result]: any = await db.query(
      `INSERT INTO category (name, imageUrl, createdAt, updatedAt)
       VALUES (?, ?, NOW(), NOW())`,
      [name.trim(), imageUrl]
    );

    const [category]: any = await db.query(
      "SELECT * FROM category WHERE id = ?",
      [result.insertId]
    );

    return ok(category[0], 201);
  } catch (error: any) {
    return fail(error.message);
  }
}

// GET /api/admin/categories?page=1&limit=10
export async function GET(req: NextRequest) {
  try {
    const { page, limit, skip } = parsePagination(req.url);

    const [categories]: any = await db.query(
      `SELECT *
       FROM category
       ORDER BY createdAt DESC
       LIMIT ? OFFSET ?`,
      [limit, skip]
    );

    const [countRows]: any = await db.query(
      "SELECT COUNT(*) as total FROM category"
    );

    const total = countRows[0].total;

    return ok(
      paginated(categories, total, page, limit)
    );
  } catch (error: any) {
    return fail(error.message);
  }
}