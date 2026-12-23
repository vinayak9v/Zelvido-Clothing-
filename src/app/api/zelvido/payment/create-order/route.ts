import { NextRequest } from "next/server";
import db from "../../../../../lib/db";
import { ok, fail, getOptionalUser } from "../../../../../lib/utils";
import { priceItems } from "../../../../../lib/pricing";
import { getCashfreeConfig } from "../../../../../lib/settings";

export async function POST(req: NextRequest) {
  let connection: any;

  try {
    // 1. Login hai to userId milega, warna guest checkout (null)
    const userId = await getOptionalUser(req);

    // 2. Get Request Data
    const { addressId, guest, items } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return fail("Cart is empty");
    }

    let finalAddressId: number | null = null;
    let guestFields: any = null;
    let customerName = "Customer";
    let customerPhone = "";

    if (userId) {
      // 3a. Registered user - saved address verify karein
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

      const [userRows]: any = await db.query(
        "SELECT name, phone FROM user WHERE id = ? LIMIT 1",
        [userId]
      );

      customerName = userRows[0]?.name || customerName;
      customerPhone = userRows[0]?.phone || "";
    } else {
      // 3b. Guest checkout - naam/phone/address seedha body se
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

      customerName = guestFields.name;
      customerPhone = guestFields.phone;
    }

    // 4. Total Calculate (DB product price se, client se bheja price kabhi trust nahi karna)
    const priced = await priceItems(items);
    if ("error" in priced) {
      return fail(priced.error);
    }
    const { total, items: pricedItems } = priced;

    // 5. Database Connection & Transaction Start
    connection = await db.getConnection();
    await connection.beginTransaction();

    const merchantOrderId = `ORD-${Date.now()}-${userId ?? "guest"}`;

    // 6. Create Order in 'orders' table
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
        "PENDING", // Online order initially pending
        total,
        merchantOrderId,
        "ONLINE",
        "PENDING"
      ]
    );

    const orderId = orderResult.insertId;

    // 7. Insert Order Items into 'orderitem' table
    for (const item of pricedItems) {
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
          item.size,
          item.color,
        ]
      );
    }

    // 8. Prepare Cashfree API Request
    const cashfreePayload = {
      order_id: merchantOrderId,
      order_amount: total,
      order_currency: "INR",
      customer_details: {
        customer_id: userId ? String(userId) : `guest-${orderId}`,
        customer_phone: customerPhone || "9999999999",
        customer_name: customerName,
        customer_email: `${customerPhone || "guest"}@zelvido.in`,
      },
      order_meta: {
        // CartPage khud hi ?order_id= param dekh kar verify-payment call karta hai (fallback for
        // mobile browsers jahan Cashfree modal ki jagah redirect ho jaata hai) -- yeh /checkout/status
        // par nahi jaata, wo page exist hi nahi karta.
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL || "https://www.zelvido.in"}/cart?order_id=${merchantOrderId}`,
      }
    };

    // Admin Settings (ya .env) se Cashfree keys
    const cashfree = await getCashfreeConfig();

    // 9. Call Cashfree API
    const cashfreeResponse = await fetch(cashfree.ordersUrl, {
      method: "POST",
      headers: {
        "x-client-id": cashfree.clientId,
        "x-client-secret": cashfree.clientSecret,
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
      cashfree_mode: cashfree.mode,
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
