import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import {
  ok,
  fail,
  parsePagination,
  paginated,
} from "../../../../../lib/utils";

// GET /api/admin/users?page=1&limit=10
export async function GET(req: NextRequest) {
  try {
    const { page, limit, skip } = parsePagination(req.url);

    const [users]: any = await db.query(
      `
      SELECT
        id,
        name,
        phone,
        email,
        isVerified,
        createdAt,
        updatedAt
      FROM user
      ORDER BY createdAt DESC
      LIMIT ? OFFSET ?
      `,
      [limit, skip]
    );

    const [countRows]: any = await db.query(
      `
      SELECT COUNT(*) AS total
      FROM user
      `
    );

    return ok(
      paginated(
        users,
        countRows[0].total,
        page,
        limit
      )
    );
  } catch (error: any) {
    return fail(error.message);
  }
}