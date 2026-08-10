import { NextRequest } from "next/server";
import db from "../../../../lib/db";
import { ok, fail } from "../../../../lib/utils";

export async function POST(req: NextRequest) {
  let connection: any;

  try {
    // Guest checkout ke baad bhi yeh callback aata hai (koi token nahi hota),
    // aur yeh sirf merchantOrderId se status check karta hai - koi userId-based
    // ownership check pehle bhi nahi tha, isliye auth zaroori nahi hai.

    // 2. Get merchantOrderId from Request Body
    const { order_id } = await req.json();

    if (!order_id) {
      return fail("order_id (Merchant Order ID) is required");
    }

    // 3. Prepare Cashfree API URL for Verification
    const CASHFREE_API_URL = process.env.CASHFREE_ENV === "PROD" 
      ? `https://api.cashfree.com/pg/orders/${order_id}` 
      : `https://sandbox.cashfree.com/pg/orders/${order_id}`;

    // 4. Fetch Order Status from Cashfree
    const cashfreeResponse = await fetch(CASHFREE_API_URL, {
      method: "GET",
      headers: {
        "x-client-id": process.env.CASHFREE_CLIENT_ID as string,
        "x-client-secret": process.env.CASHFREE_CLIENT_SECRET as string,
        "x-api-version": "2023-08-01",
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    });

    const responseText = await cashfreeResponse.text();
    let cashfreeData: any = {};
    
    try {
      cashfreeData = JSON.parse(responseText);
    } catch (e) {
      cashfreeData = { raw_response: responseText };
    }

    if (!cashfreeResponse.ok) {
      console.error("Cashfree Verify Error:", cashfreeData);
      return fail("Failed to verify order with Cashfree");
    }

    const paymentStatus = cashfreeData.order_status; // e.g., PAID, ACTIVE, EXPIRED, FAILED

    // 5. Map Cashfree Status to our Database Statuses
    let dbPaymentStatus = "PENDING"; // for 'payment' table (ENUM: PENDING, SUCCESS, FAILED, REFUNDED)
    let dbOrderPaymentStatus = "PENDING"; // for 'orders' table (ENUM: PENDING, PAID, FAILED, REFUNDED)
    let dbOrderStatus = "PENDING"; // for 'orders' table (ENUM: PENDING, CONFIRMED, CANCELLED...)

    if (paymentStatus === "PAID") {
      dbPaymentStatus = "SUCCESS";
      dbOrderPaymentStatus = "PAID";
      dbOrderStatus = "CONFIRMED";
    } else if (paymentStatus === "FAILED" || paymentStatus === "EXPIRED" || paymentStatus === "USER_DROPPED") {
      dbPaymentStatus = "FAILED";
      dbOrderPaymentStatus = "FAILED";
      dbOrderStatus = "CANCELLED";
    }

    // 6. Database Connection & Transaction Start
    connection = await db.getConnection();
    await connection.beginTransaction();

    // 7. Update 'payment' Table
    await connection.query(
      `
      UPDATE payment 
      SET status = ?, gatewayPaymentId = ?, gatewayResponse = ? 
      WHERE gatewayOrderId = ?
      `,
      [
        dbPaymentStatus,
        cashfreeData.order_status === "PAID" && cashfreeData.payment_session_id ? cashfreeData.payment_session_id : null, 
        JSON.stringify(cashfreeData), 
        order_id
      ]
    );

    // 8. Update 'orders' Table
    await connection.query(
      `
      UPDATE orders 
      SET paymentStatus = ?, status = ? 
      WHERE merchantOrderId = ?
      `,
      [dbOrderPaymentStatus, dbOrderStatus, order_id]
    );

    // 9. Commit Transaction
    await connection.commit();

    return ok({
      order_id: order_id,
      cashfree_status: paymentStatus,
      is_paid: paymentStatus === "PAID",
      message: paymentStatus === "PAID" ? "Payment successful and order confirmed" : "Payment pending or failed",
    });

  } catch (error: any) {
    if (connection) {
      await connection.rollback();
    }
    console.error("Verify Payment Error:", error);
    return fail(error.message);
  } finally {
    if (connection) {
      connection.release();
    }
  }
}