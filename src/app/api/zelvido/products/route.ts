// app/api/products/route.ts

import { NextRequest } from "next/server";
import db from "../../../../lib/db";
import { ok, fail, parsePagination, paginated } from "../../../../lib/utils";

// GET /api/products?page=1&limit=12&categoryId=&search=&minPrice=&maxPrice=
export async function GET(req: NextRequest) {
  try {
    const { page, limit, skip } = parsePagination(req.url);

    const { searchParams } = new URL(req.url);

    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort");

    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    // Category filter (product ka primary category ya kisi bhi assigned category se match)
    if (categoryId) {
      whereClause += " AND EXISTS (SELECT 1 FROM productcategory pc WHERE pc.productId = p.id AND pc.categoryId = ?)";
      params.push(Number(categoryId));
    }

    // Search filter
    if (search) {
      whereClause += `
        AND (
          p.name LIKE ?
          OR p.shortDescription LIKE ?
        )
      `;

      params.push(
        `%${search}%`,
        `%${search}%`
      );
    }

    // Price filter
    if (minPrice) {
      whereClause += " AND p.price >= ?";
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      whereClause += " AND p.price <= ?";
      params.push(Number(maxPrice));
    }

    let orderByClause = "ORDER BY p.createdAt DESC";
    if (sort === "price_asc") {
      orderByClause = "ORDER BY COALESCE(p.discountPrice, p.price) ASC";
    } else if (sort === "price_desc") {
      orderByClause = "ORDER BY COALESCE(p.discountPrice, p.price) DESC";
    } else if (sort === "bestsellers") {
      orderByClause = `
        ORDER BY (
          SELECT COALESCE(SUM(oi.quantity), 0)
          FROM orderitem oi
          WHERE oi.productId = p.id
        ) DESC, p.createdAt DESC
      `;
    }

    const [products]: any = await db.query(
      `
      SELECT
        p.*,
        c.id AS categoryId,
        c.name AS categoryName

      FROM product p

      LEFT JOIN category c
        ON c.id = p.categoryId

      ${whereClause}

      ${orderByClause}
      LIMIT ? OFFSET ?
      `,
      [...params, limit, skip]
    );

    // Batch-load images/colors/sizes for the whole page in 3 queries instead of N+1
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

        product.category = {
          id: product.categoryId,
          name: product.categoryName,
        };
      }
    }

    const [countRows]: any = await db.query(
      `
      SELECT COUNT(*) AS total
      FROM product p
      ${whereClause}
      `,
      params
    );

    const total = countRows[0].total;

    return ok(
      paginated(
        products,
        total,
        page,
        limit
      )
    );
  } catch (error: any) {
    return fail(
      error.message || "Failed to fetch products"
    );
  }
}