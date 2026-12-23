import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { ok, fail } from "../../../../../lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q");

    if (!q?.trim()) {
      return fail("Search query required");
    }

    const [products]: any = await db.query(
      `
      SELECT
        p.*,
        c.name AS categoryName
      FROM product p
      LEFT JOIN category c
        ON c.id = p.categoryId
      WHERE
        p.name LIKE ?
        OR p.sku LIKE ?
        OR p.shortDescription LIKE ?
      ORDER BY p.createdAt DESC
      `,
      [
        `%${q}%`,
        `%${q}%`,
        `%${q}%`,
      ]
    );

    const productIds = products.map((p: any) => p.id);

    if (productIds.length > 0) {
      const [images]: any = await db.query(
        `
        SELECT id, productId, imageUrl
        FROM productimage
        WHERE productId IN (?)
        ORDER BY id ASC
        `,
        [productIds]
      );

      const imageByProduct = new Map<number, string>();
      for (const img of images) {
        if (!imageByProduct.has(img.productId)) {
          imageByProduct.set(img.productId, img.imageUrl);
        }
      }

      for (const product of products) {
        product.image = imageByProduct.get(product.id) || null;
      }
    }

    return ok(products);
  } catch (error: any) {
    return fail(error.message);
  }
}