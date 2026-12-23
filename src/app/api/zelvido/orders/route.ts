import { NextRequest } from "next/server";
import db from "../../../../lib/db";
import { ok, fail, parsePagination, paginated } from "../../../../lib/utils";

// GET /api/admin/orders?page=1&limit=10
export async function GET(req: NextRequest) {
  try {
    const { page, limit, skip } = parsePagination(req.url);

    const [orders]: any = await db.query(
      `
      SELECT
        o.id,
        o.userId,
        o.addressId,
        o.guestName,
        o.guestPhone,
        o.guestAddressLine1,
        o.guestAddressLine2,
        o.guestCity,
        o.guestState,
        o.guestPincode,
        o.status,
        o.total,
        o.paymentMethod,
        o.paymentStatus,
        o.merchantOrderId,
        o.createdAt,
        o.updatedAt,

        u.id AS customerId,
        u.name AS customerName,
        u.email,
        u.phone,

        a.label,
        a.line1,
        a.line2,
        a.city,
        a.state,
        a.pincode,
        a.isDefault

      FROM orders o

      LEFT JOIN user u
        ON u.id = o.userId

      LEFT JOIN address a
        ON a.id = o.addressId

      WHERE o.status = 'CONFIRMED'

      ORDER BY o.createdAt DESC
      LIMIT ? OFFSET ?
      `,
      [limit, skip]
    );

    // Order items ko batch mein load karo (N+1 se bachne ke liye)
    const orderIds = orders.map((o: any) => o.id);
    const itemsByOrder = new Map<number, any[]>();

    if (orderIds.length > 0) {
      const [items]: any = await db.query(
        `
        SELECT
          oi.id,
          oi.orderId,
          oi.productId,
          oi.quantity,
          oi.price,
          oi.size,
          oi.color,

          p.name,
          p.sku,
          p.price AS originalPrice,
          p.discountPrice,

          (
            SELECT imageUrl
            FROM productimage
            WHERE productId = p.id
            LIMIT 1
          ) AS imageUrl

        FROM orderitem oi

        LEFT JOIN product p
          ON p.id = oi.productId

        WHERE oi.orderId IN (?)
        `,
        [orderIds]
      );

      for (const item of items) {
        if (!itemsByOrder.has(item.orderId)) itemsByOrder.set(item.orderId, []);
        itemsByOrder.get(item.orderId)!.push(item);
      }
    }

    for (const order of orders) {
      const items = itemsByOrder.get(order.id) || [];

      // Guest order ho to userId/addressId null hote hain - tab guest* columns se fallback lein
      order.customer = {
        id: order.customerId,
        name: order.customerName || order.guestName,
        email: order.email,
        phone: order.phone || order.guestPhone,
      };

      order.address = {
        id: order.addressId,
        label: order.label,
        line1: order.line1 || order.guestAddressLine1,
        line2: order.line2 || order.guestAddressLine2,
        city: order.city || order.guestCity,
        state: order.state || order.guestState,
        pincode: order.pincode || order.guestPincode,
        isDefault: order.isDefault,
      };

      order.items = items.map((item: any) => ({
        id: item.id,
        orderId: item.orderId,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
        color: item.color,
        product: {
          id: item.productId,
          name: item.name,
          sku: item.sku,
          price: item.originalPrice,
          discountPrice: item.discountPrice,
          image: item.imageUrl,
        },
      }));

      delete order.customerId;
      delete order.customerName;
      delete order.email;
      delete order.phone;

      delete order.label;
      delete order.line1;
      delete order.line2;
      delete order.city;
      delete order.state;
      delete order.pincode;
      delete order.isDefault;

      delete order.guestName;
      delete order.guestPhone;
      delete order.guestAddressLine1;
      delete order.guestAddressLine2;
      delete order.guestCity;
      delete order.guestState;
      delete order.guestPincode;
    }

    const [countRows]: any = await db.query(
      `SELECT COUNT(*) AS total FROM orders o WHERE o.status = 'CONFIRMED'`
    );
    const total = countRows[0].total;

    return ok(
      paginated(orders, total, page, limit)
    );

  } catch (error: any) {
    return fail(error.message);
  }
}
