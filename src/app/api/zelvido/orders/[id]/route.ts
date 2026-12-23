
import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { ok, fail } from "../../../../../lib/utils";

// PUT /api/admin/orders/:id
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const { status } = await req.json();

    const validStatus = [
      "PENDING",
      "CONFIRMED",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!validStatus.includes(status)) {
      return fail("Invalid order status");
    }

    const [orders]: any = await db.query(
      `
      SELECT id
      FROM orders
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (orders.length === 0) {
      return fail("Order not found", 404);
    }

    // If delivered then COD payment becomes paid
    if (status === "DELIVERED") {
      await db.query(
        `
        UPDATE orders
        SET
          status = ?,
          paymentStatus = 'PAID',
          updatedAt = NOW()
        WHERE id = ?
        `,
        [status, id]
      );
    } else {
      await db.query(
        `
        UPDATE orders
        SET
          status = ?,
          updatedAt = NOW()
        WHERE id = ?
        `,
        [status, id]
      );
    }

    const [updatedOrder]: any = await db.query(
      `
      SELECT *
      FROM orders
      WHERE id = ?
      `,
      [id]
    );

    return ok(updatedOrder[0]);

  } catch (error: any) {
    return fail(error.message);
  }
}