import db from "../../../../lib/db";
import { ok, fail } from "../../../../lib/utils";

// GET /api/trending -- public, home page Trending section ke liye
export async function GET() {
  try {
    const [images]: any = await db.query(
      `SELECT id, imageUrl FROM trendingimage ORDER BY sortOrder ASC, id ASC`
    );

    return ok(images);
  } catch (error: any) {
    return fail(error.message);
  }
}
