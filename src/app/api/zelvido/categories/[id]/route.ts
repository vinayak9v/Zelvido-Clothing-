import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { ok, fail } from "../../../../../lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const categoryId = Number(id);

    if (isNaN(categoryId)) {
      return fail("Invalid category id");
    }

    const [products]: any = await db.query(
      `
      SELECT DISTINCT
        p.*,
        c.name AS categoryName
      FROM product p
      LEFT JOIN category c
        ON c.id = p.categoryId
      JOIN productcategory pc
        ON pc.productId = p.id
      WHERE pc.categoryId = ?
      ORDER BY p.createdAt DESC
      `,
      [categoryId]
    );

    const productIds = products.map((p: any) => p.id);

    if (productIds.length > 0) {
      const [images]: any = await db.query(
        `SELECT id, productId, imageUrl FROM productimage WHERE productId IN (?)`,
        [productIds]
      );
      const [colors]: any = await db.query(
        `SELECT id, productId, color FROM productcolor WHERE productId IN (?)`,
        [productIds]
      );
      const [sizes]: any = await db.query(
        `SELECT id, productId, size FROM productsize WHERE productId IN (?)`,
        [productIds]
      );

      const imagesByProduct = new Map<number, any[]>();
      for (const img of images) {
        if (!imagesByProduct.has(img.productId)) imagesByProduct.set(img.productId, []);
        imagesByProduct.get(img.productId)!.push(img);
      }

      const colorsByProduct = new Map<number, any[]>();
      for (const color of colors) {
        if (!colorsByProduct.has(color.productId)) colorsByProduct.set(color.productId, []);
        colorsByProduct.get(color.productId)!.push(color);
      }

      const sizesByProduct = new Map<number, any[]>();
      for (const size of sizes) {
        if (!sizesByProduct.has(size.productId)) sizesByProduct.set(size.productId, []);
        sizesByProduct.get(size.productId)!.push(size);
      }

      for (const product of products) {
        product.images = imagesByProduct.get(product.id) || [];
        product.colors = colorsByProduct.get(product.id) || [];
        product.sizes = sizesByProduct.get(product.id) || [];
      }
    } else {
      for (const product of products) {
        product.images = [];
        product.colors = [];
        product.sizes = [];
      }
    }

    return ok(products);
  } catch (error: any) {
    return fail(error.message);
  }
}