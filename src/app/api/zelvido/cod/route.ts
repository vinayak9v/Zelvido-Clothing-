import { NextRequest } from "next/server";
import db from "../../../../lib/db";
import { ok, fail, getOptionalUser } from "../../../../lib/utils";
import { priceItems } from "../../../../lib/pricing";

export async function POST(req: NextRequest) {
  let connection: any;

  try {
    // Login hai to userId milega, warna guest checkout (null)
    const userId = await getOptionalUser(req);

    const { addressId, guest, items } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return fail("Cart is empty");
    }

    let finalAddressId: number | null = null;
    let guestFields: any = null;

    if (userId) {
      // Registered user - saved address use karein
      if (!addressId) {
        return fail("Address is required");
      }

      const [address]: any = await db.query(
        `SELECT id FROM address WHERE id = ? AND userId = ? LIMIT 1`,
        [addressId, userId]
      );

      if (address.length === 0) {
        return fail("Invalid address");
      }

      finalAddressId = addressId;
    } else {
      // Guest checkout - naam/phone/address seedha body se
      if (
        !guest?.name?.trim() ||
        !guest?.phone?.trim() ||
        !guest?.line1?.trim() ||
        !guest?.city?.trim() ||
        !guest?.state?.trim() ||
        !guest?.pincode?.trim()
      ) {
        return fail("Name, phone and complete address are required");
      }

      guestFields = {
        name: guest.name.trim(),
        phone: guest.phone.trim(),
        line1: guest.line1.trim(),
        line2: guest.line2?.trim() || null,
        city: guest.city.trim(),
        state: guest.state.trim(),
        pincode: guest.pincode.trim(),
      };
    }

    // Total Calculate (DB product price se, client se bheja price kabhi trust nahi karna)
    const priced = await priceItems(items);
    if ("error" in priced) {
      return fail(priced.error);
    }
    const { total, items: pricedItems } = priced;

    connection = await db.getConnection();

    await connection.beginTransaction();

    const merchantOrderId = `COD-${Date.now()}-${userId ?? "guest"}`;

    // Create Order
    const [orderResult]: any = await connection.query(
      `
      INSERT INTO orders
      (
        userId,
        addressId,
        guestName,
        guestPhone,
        guestAddressLine1,
        guestAddressLine2,
        guestCity,
        guestState,
        guestPincode,
        status,
        total,
        merchantOrderId,
        paymentMethod,
        paymentStatus
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        finalAddressId,
        guestFields?.name ?? null,
        guestFields?.phone ?? null,
        guestFields?.line1 ?? null,
        guestFields?.line2 ?? null,
        guestFields?.city ?? null,
        guestFields?.state ?? null,
        guestFields?.pincode ?? null,
        "CONFIRMED",
        total,
        merchantOrderId,
        "COD",
        "PENDING",
      ]
    );

    const orderId = orderResult.insertId;

    // Insert Order Items
    for (const item of pricedItems) {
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
          item.size,
          item.color,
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
