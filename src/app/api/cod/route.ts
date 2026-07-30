import { NextRequest, NextResponse } from "next/server";
import db from "../../../lib/db";
import { ok, fail, requireUser } from "../../../lib/utils";

export async function POST(req: NextRequest) {
  let connection: any;

  try {
    // User Authentication
    const result = await requireUser(req);

    if (result instanceof NextResponse) {
      return result;
    }

    const userId = result;

    const { addressId, items } = await req.json();

    if (!addressId) {
      return fail("Address is required");
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return fail("Cart is empty");
    }

    // Address Verify
    const [address]: any = await db.query(
      `
      SELECT id
      FROM address
      WHERE id = ?
      AND userId = ?
      LIMIT 1
      `,
      [addressId, userId]
    );

    if (address.length === 0) {
      return fail("Invalid address");
    }

    // Total Calculate
    let total = 0;

    for (const item of items) {
      total += Number(item.price) * Number(item.quantity);
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    const merchantOrderId = `COD-${Date.now()}-${userId}`;

    // Create Order
    const [orderResult]: any = await connection.query(
      `
      INSERT INTO orders
      (
        userId,
        addressId,
        status,
        total,
        merchantOrderId,
        paymentMethod,
        paymentStatus
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        addressId,
        "CONFIRMED",
        total,
        merchantOrderId,
        "COD",
        "PENDING",
      ]
    );

    const orderId = orderResult.insertId;

    // Insert Order Items
    for (const item of items) {
      await connection.query(
        `
        INSERT INTO orderitem
        (
          orderId,
          productId,
          quantity,
          price,
          size,
          color
        )
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          orderId,
          item.productId,
          item.quantity,
          item.price,
          item.size || null,
          item.color || null,
        ]
      );
    }

    await connection.commit();

    return ok({
      orderId,
      merchantOrderId,
      total,
      message: "COD Order Placed Successfully",
    });
  } catch (error: any) {
    if (connection) {
      await connection.rollback();
    }

    return fail(error.message);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}