import db from "../../../../lib/db";
import { ok, fail } from "../../../../lib/utils";

// GET /api/hero -- public, home page Hero slider ke liye
export async function GET() {
  try {
    const [images]: any = await db.query(
      `SELECT id, imageUrl FROM heroimage ORDER BY sortOrder ASC, id ASC`
    );

    return ok(images);
  } catch (error: any) {
    return fail(error.message);
  }
}
