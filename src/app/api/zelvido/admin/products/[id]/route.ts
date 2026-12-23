// app/api/admin/products/[id]/route.ts

import { NextRequest } from "next/server";
import { writeFile, unlink } from "fs/promises";
import path from "path";
import db from "../../../../../../lib/db";
import { UPLOAD_DIR } from "../../../../../../lib/uploads";
import { ok, fail } from "../../../../../../lib/utils";


// GET /api/admin/products/:id
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;
    const id = Number(idParam);

    const [products]: any = await db.query(
      `
      SELECT
        p.*,
        c.id as categoryId,
        c.name as categoryName
      FROM product p
      LEFT JOIN category c ON c.id = p.categoryId
      WHERE p.id = ?
      `,
      [id]
    );

    if (products.length === 0) {
      return fail("Product not found", 404);
    }

    const product = products[0];

    const [images]: any = await db.query(
      "SELECT imageUrl FROM productimage WHERE productId = ?",
      [id]
    );

    const [colors]: any = await db.query(
      "SELECT color FROM productcolor WHERE productId = ?",
      [id]
    );

    const [sizes]: any = await db.query(
      "SELECT size FROM productsize WHERE productId = ?",
      [id]
    );

    const [productCategories]: any = await db.query(
      "SELECT categoryId FROM productcategory WHERE productId = ?",
      [id]
    );

    product.images = images.map((x: any) => x.imageUrl);
    product.colors = colors.map((x: any) => x.color);
    product.sizes = sizes.map((x: any) => x.size);
    product.categoryIds = productCategories.length > 0
      ? productCategories.map((x: any) => x.categoryId)
      : [product.categoryId];

    return ok(product);
  } catch (error: any) {
    return fail(error.message);
  }
}

// DELETE /api/admin/products/:id
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;
    const id = Number(idParam);

    if (isNaN(id)) {
      return fail("Invalid product id", 400);
    }

    // Check product exists
    const [products]: any = await db.query(
      "SELECT id FROM product WHERE id = ?",
      [id]
    );

    if (products.length === 0) {
      return fail("Product not found", 404);
    }

    // Delete dependent records
    await db.query(
      "DELETE FROM orderitem WHERE productId = ?",
      [id]
    );

    // These are optional because your DB already has ON DELETE CASCADE
    await db.query(
      "DELETE FROM productimage WHERE productId = ?",
      [id]
    );

    await db.query(
      "DELETE FROM productcolor WHERE productId = ?",
      [id]
    );

    await db.query(
      "DELETE FROM productsize WHERE productId = ?",
      [id]
    );

    // Delete product
    await db.query(
      "DELETE FROM product WHERE id = ?",
      [id]
    );

    return ok({
      message: "Product deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE PRODUCT ERROR:", error);
    return fail(error.message);
  }
}

// PUT /api/admin/products/:id
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;
    const id = Number(idParam);

    const formData = await req.formData();

    // Text fields extract karein
    const name = formData.get("name")?.toString();
    const sku = formData.get("sku")?.toString();
    const shortDescription = formData.get("shortDescription")?.toString();
    const fullDescription = formData.get("fullDescription")?.toString();
    const price = formData.get("price")?.toString();
    const discountPrice = formData.get("discountPrice")?.toString();
    const legacyCategoryId = formData.get("categoryId")?.toString();

    // Colors, Sizes aur Existing Images (URLs)
    const colorsField = formData.get("colors")?.toString();
    const sizesField = formData.get("sizes")?.toString();
    const existingImagesField = formData.get("existingImages")?.toString();
    const categoryIdsField = formData.get("categoryIds")?.toString();

    const colors = colorsField ? JSON.parse(colorsField) : null;
    const sizes = sizesField ? JSON.parse(sizesField) : null;
    const existingImages: string[] = existingImagesField ? JSON.parse(existingImagesField) : [];

    // categoryIds (multi-select) prefer karein, warna purane single categoryId field par fallback karein
    const categoryIds: number[] | null = categoryIdsField
      ? JSON.parse(categoryIdsField).map((cid: any) => Number(cid))
      : (legacyCategoryId ? [Number(legacyCategoryId)] : null);

    if (categoryIds !== null && categoryIds.length === 0) {
      return fail("At least one category is required");
    }

    // Check product existence
    const [products]: any = await db.query(
      "SELECT * FROM product WHERE id = ?",
      [id]
    );

    if (products.length === 0) {
      return fail("Product not found", 404);
    }

    const product = products[0];

    // SKU Validation
    if (sku && sku.trim() !== product.sku) {
      const [skuExists]: any = await db.query(
        "SELECT id FROM product WHERE sku = ?",
        [sku.trim()]
      );

      if (skuExists.length > 0) {
        return fail("SKU already exists");
      }
    }

    // Update Product Details
    await db.query(
      `
      UPDATE product
      SET
        name = ?,
        sku = ?,
        shortDescription = ?,
        fullDescription = ?,
        price = ?,
        discountPrice = ?,
        categoryId = ?,
        updatedAt = NOW()
      WHERE id = ?
      `,
      [
        name ? name.trim() : product.name,
        sku ? sku.trim() : product.sku,
        shortDescription !== undefined ? shortDescription : product.shortDescription,
        fullDescription !== undefined ? fullDescription : product.fullDescription,
        price ? Number(price) : product.price,
        discountPrice !== undefined ? (discountPrice ? Number(discountPrice) : null) : product.discountPrice,
        categoryIds ? categoryIds[0] : product.categoryId,
        id,
      ]
    );

    // Multi-category mapping replace (agar bheje gaye hain)
    if (categoryIds !== null) {
      await db.query("DELETE FROM productcategory WHERE productId = ?", [id]);
      for (const catId of categoryIds) {
        await db.query(
          "INSERT INTO productcategory (productId, categoryId) VALUES (?, ?)",
          [id, catId]
        );
      }
    }

    // --- SMART IMAGE HANDLING ---
    // 1. Database se sabhi current images fetch karein
    const [currentImagesDb]: any = await db.query(
      "SELECT imageUrl FROM productimage WHERE productId = ?",
      [id]
    );

    const currentImageUrls = currentImagesDb.map((img: any) => img.imageUrl);

    // 2. Wo images jo user ne hata di hain (frontend par ab nahi hain), unhe server se delete karein
    const imagesToDelete = currentImageUrls.filter((url: string) => !existingImages.includes(url));
    
    for (const imgUrl of imagesToDelete) {
      try {
        if (imgUrl.startsWith("/uploads/")) {
          const filePath = path.join(UPLOAD_DIR, path.basename(imgUrl));
          await unlink(filePath);
        }
      } catch (err) {
        // Ignore error if file doesn't exist
      }
    }

    // 3. Database se sabhi purani entries hata kar, sirf `existingImages` rakhein
    await db.query("DELETE FROM productimage WHERE productId = ?", [id]);

    for (const imgUrl of existingImages) {
      await db.query(
        "INSERT INTO productimage (productId, imageUrl) VALUES (?, ?)",
        [id, imgUrl]
      );
    }

    // 4. Nayi uploaded files ko process karke database mein jod dein
    const newImageFiles = formData.getAll("images") as File[];
    
    for (const file of newImageFiles) {
      if (file && typeof file === "object" && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const filename = `${uniqueSuffix}-${file.name.replace(/\s+/g, "_")}`;
        
        const filePath = path.join(UPLOAD_DIR, filename);

        await writeFile(filePath, buffer);

        const imageUrl = `/uploads/${filename}`;

        await db.query(
          "INSERT INTO productimage (productId, imageUrl) VALUES (?, ?)",
          [id, imageUrl]
        );
      }
    }

    // Colors replace (agar bheje gaye hain)
    if (colors !== null) {
      await db.query("DELETE FROM productcolor WHERE productId = ?", [id]);
      for (const color of colors) {
        await db.query(
          "INSERT INTO productcolor (productId, color) VALUES (?, ?)",
          [id, color]
        );
      }
    }

    // Sizes replace (agar bheje gaye hain)
    if (sizes !== null) {
      await db.query("DELETE FROM productsize WHERE productId = ?", [id]);
      for (const size of sizes) {
        await db.query(
          "INSERT INTO productsize (productId, size) VALUES (?, ?)",
          [id, size]
        );
      }
    }

    const [updated]: any = await db.query(
      `
      SELECT p.*, c.name as categoryName
      FROM product p
      LEFT JOIN category c ON c.id = p.categoryId
      WHERE p.id = ?
      `,
      [id]
    );

    return ok(updated[0]);
  } catch (error: any) {
    return fail(error.message);
  }
}