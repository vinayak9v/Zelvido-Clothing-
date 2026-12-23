// app/api/admin/products/route.ts

import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { UPLOAD_DIR } from "../../../../../lib/uploads";
import { writeFile } from "fs/promises";
import path from "path";
import { ok, fail, parsePagination, paginated } from "../../../../../lib/utils";

// POST /api/admin/products
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    // Text fields extract karein
    const name = formData.get("name")?.toString();
    const sku = formData.get("sku")?.toString();
    const shortDescription = formData.get("shortDescription")?.toString();
    const fullDescription = formData.get("fullDescription")?.toString();
    const price = formData.get("price")?.toString();
    const discountPrice = formData.get("discountPrice")?.toString();

    // Arrays/JSON fields agar frontend se JSON string ya multiple values aa rahe hain
    const colorsField = formData.get("colors")?.toString();
    const sizesField = formData.get("sizes")?.toString();
    const categoryIdsField = formData.get("categoryIds")?.toString();
    const legacyCategoryId = formData.get("categoryId")?.toString();

    const colors = colorsField ? JSON.parse(colorsField) : [];
    const sizes = sizesField ? JSON.parse(sizesField) : [];

    // categoryIds (multi-select) prefer karein, warna purane single categoryId field par fallback karein
    const categoryIds: number[] = categoryIdsField
      ? JSON.parse(categoryIdsField).map((id: any) => Number(id))
      : (legacyCategoryId ? [Number(legacyCategoryId)] : []);

    // Validation
    if (!name?.trim()) return fail("Product name is required");
    if (!sku?.trim()) return fail("SKU is required");
    if (!price || isNaN(Number(price))) return fail("Valid price is required");
    if (categoryIds.length === 0) return fail("At least one category is required");

    // Check SKU
    const [skuRows]: any = await db.query(
      "SELECT id FROM product WHERE sku = ?",
      [sku.trim()]
    );

    if (skuRows.length > 0) {
      return fail("SKU already exists");
    }

    // Check all selected categories exist
    const [categoryRows]: any = await db.query(
      "SELECT id FROM category WHERE id IN (?)",
      [categoryIds]
    );

    if (categoryRows.length !== categoryIds.length) {
      return fail("One or more selected categories were not found");
    }

    // Create product (primary category = first selected one, for backward-compat columns)
    const primaryCategoryId = categoryIds[0];

    const [result]: any = await db.query(
      `
      INSERT INTO product (
        name,
        sku,
        shortDescription,
        fullDescription,
        price,
        discountPrice,
        categoryId,
        createdAt,
        updatedAt
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `,
      [
        name.trim(),
        sku.trim(),
        shortDescription || null,
        fullDescription || null,
        Number(price),
        discountPrice ? Number(discountPrice) : null,
        primaryCategoryId,
      ]
    );

    const productId = result.insertId;

    // Multi-category mapping
    for (const catId of categoryIds) {
      await db.query(
        `
        INSERT INTO productcategory (productId, categoryId)
        VALUES (?, ?)
        `,
        [productId, catId]
      );
    }

    // Handle Image Uploads (Multiple files support)
    const imageFiles = formData.getAll("images") as File[];

    for (const file of imageFiles) {
      if (file && typeof file === "object" && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Unique filename generate karein taaki naam duplicate na ho
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const filename = `${uniqueSuffix}-${file.name.replace(/\s+/g, "_")}`;
        
        const filePath = path.join(UPLOAD_DIR, filename);

        // File ko local folder mein save karein
        await writeFile(filePath, buffer);

        // Database mein public URL save karein (e.g., /uploads/filename)
        const imageUrl = `/uploads/${filename}`;

        await db.query(
          `
          INSERT INTO productimage (productId, imageUrl)
          VALUES (?, ?)
          `,
          [productId, imageUrl]
        );
      }
    }

    // Colors insert karein
    for (const color of colors) {
      await db.query(
        `
        INSERT INTO productcolor (productId, color)
        VALUES (?, ?)
        `,
        [productId, color]
      );
    }

    // Sizes insert karein
    for (const size of sizes) {
      await db.query(
        `
        INSERT INTO productsize (productId, size)
        VALUES (?, ?)
        `,
        [productId, size]
      );
    }

    const [product]: any = await db.query(
      `
      SELECT p.*, c.name as categoryName
      FROM product p
      LEFT JOIN category c ON c.id = p.categoryId
      WHERE p.id = ?
      `,
      [productId]
    );

    return ok(product[0], 201);
  } catch (error: any) {
    return fail(error.message);
  }
}
// GET /api/admin/products
export async function GET(req: NextRequest) {
  try {
    const { page, limit, skip } = parsePagination(req.url);

    const { searchParams } = new URL(req.url);

    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");

    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    if (categoryId) {
      whereClause += " AND EXISTS (SELECT 1 FROM productcategory pc WHERE pc.productId = p.id AND pc.categoryId = ?)";
      params.push(Number(categoryId));
    }

    if (search) {
      whereClause += `
        AND (
          p.name LIKE ?
          OR p.sku LIKE ?
        )
      `;

      params.push(
        `%${search}%`,
        `%${search}%`
      );
    }

    const [products]: any = await db.query(
      `
      SELECT
        p.id,
        p.name,
        p.price,
        p.discountPrice,
        c.name AS categoryName,

        (
          SELECT imageUrl
          FROM productimage pi
          WHERE pi.productId = p.id
          LIMIT 1
        ) AS image

      FROM product p
      LEFT JOIN category c
      ON c.id = p.categoryId

      ${whereClause}

      ORDER BY p.createdAt DESC
      LIMIT ? OFFSET ?
      `,
      [...params, limit, skip]
    );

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
    return fail(error.message);
  }
}