import { NextRequest, NextResponse } from "next/server";
import db from "../../../../lib/db";
import { ok, fail, requireUser } from "../../../../lib/utils";

export async function POST(req: NextRequest) {
  let connection: any;

  try {
    // 1. User Authentication (Just like your COD code)
    const result = await requireUser(req);
    if (result instanceof NextResponse) {
      return result;
    }
    const userId = result;

    // 2. Get Request Data
    const { addressId, items } = await req.json();

    if (!addressId) {
      return fail("Address is required");
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return fail("Cart is empty");
    }

    // 3. Address Verify (Using 'address' table like your COD code)
    const [address]: any = await db.query(
      `SELECT id FROM address WHERE id = ? AND userId = ? LIMIT 1`,
      [addressId, userId]
    );

    if (address.length === 0) {
      return fail("Invalid address");
    }

    // 4. Total Calculate (Directly from items array)
    let total = 0;
    for (const item of items) {
      total += Number(item.price) * Number(item.quantity);
    }

    // 5. Database Connection & Transaction Start
    connection = await db.getConnection();
    await connection.beginTransaction();

    const merchantOrderId = `ORD-${Date.now()}-${userId}`;

    // 6. Create Order in 'orders' table
    const [orderResult]: any = await connection.query(
      `
      INSERT INTO orders 
      (userId, addressId, status, total, merchantOrderId, paymentMethod, paymentStatus) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        addressId,
        "PENDING", // Online order initially pending
        total,
        merchantOrderId,
        "ONLINE",
        "PENDING"
      ]
    );

    const orderId = orderResult.insertId;

    // 7. Insert Order Items into 'orderitem' table
    for (const item of items) {
      await connection.query(
        `
        INSERT INTO orderitem 
        (orderId, productId, quantity, price, size, color) 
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

    // 8. Prepare Cashfree API Request
    const cashfreePayload = {
      order_id: merchantOrderId,
      order_amount: total,
      order_currency: "INR",
      customer_details: {
        customer_id: String(userId),
        customer_phone: "9999999999", // Note: Cashfree requires phone. Update if you have it in DB.
        customer_name: `User ${userId}`, 
        customer_email: `user${userId}@example.com`,
      },
      order_meta: {
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL || "https://www.viazo.in"}/checkout/status?order_id=${merchantOrderId}`,
      }
    };

    const CASHFREE_API_URL = process.env.CASHFREE_ENV === "PROD" 
      ? "https://api.cashfree.com/pg/orders" 
      : "https://sandbox.cashfree.com/pg/orders";

    // 9. Call Cashfree API
    const cashfreeResponse = await fetch(CASHFREE_API_URL, {
      method: "POST",
      headers: {
        "x-client-id": process.env.CASHFREE_CLIENT_ID as string,
        "x-client-secret": process.env.CASHFREE_CLIENT_SECRET as string,
        "x-api-version": "2023-08-01",
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(cashfreePayload),
    });

    const responseText = await cashfreeResponse.text();
    let cashfreeData: any = {};
    
    try {
      cashfreeData = JSON.parse(responseText);
    } catch (e) {
      cashfreeData = { raw_response: responseText };
    }

    if (!cashfreeResponse.ok) {
      console.error("Cashfree API Error:", cashfreeData);
      await connection.rollback(); 
      return fail("Failed to create Cashfree order");
    }

    // 10. Save Payment details in 'payment' table
    await connection.query(
      `
      INSERT INTO payment 
      (orderId, paymentGateway, gatewayOrderId, paymentSessionId, amount, currency, status, gatewayResponse) 
      VALUES (?, 'CASHFREE', ?, ?, ?, 'INR', 'PENDING', ?)
      `,
      [
        orderId, 
        cashfreeData.order_id, 
        cashfreeData.payment_session_id, 
        total, 
        JSON.stringify(cashfreeData)
      ]
    );

    // 11. Commit Transaction 
    await connection.commit();

    return ok({
      dbOrderId: orderId,
      merchantOrderId: merchantOrderId,
      payment_session_id: cashfreeData.payment_session_id,
      payment_link: cashfreeData.payment_link || null,
      total: total,
      message: "Online Order Placed Successfully, redirecting to payment...",
    });

  } catch (error: any) {
    if (connection) {
      await connection.rollback();
    }
    console.error("Create Order Error:", error);
    return fail(error.message);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}