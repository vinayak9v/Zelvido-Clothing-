import { NextRequest } from "next/server";
import db from "../../../../../../lib/db";
import { UPLOAD_DIR } from "../../../../../../lib/uploads";
import { unlink } from "fs/promises";
import path from "path";
import { ok, fail } from "../../../../../../lib/utils";

// DELETE /api/admin/trending/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const imageId = Number(id);

    if (isNaN(imageId)) {
      return fail("Invalid image id");
    }

    const [rows]: any = await db.query(
      `SELECT imageUrl FROM trendingimage WHERE id = ?`,
      [imageId]
    );

    if (rows.length === 0) {
      return fail("Image not found", 404);
    }

    await db.query(`DELETE FROM trendingimage WHERE id = ?`, [imageId]);

    const filename = path.basename(rows[0].imageUrl);
    try {
      await unlink(path.join(UPLOAD_DIR, filename));
    } catch {
      // File pehle se hi missing ho sakti hai -- DB row delete ho gayi, yeh kaafi hai
    }

    return ok({ id: imageId });
  } catch (error: any) {
    return fail(error.message);
  }
}
