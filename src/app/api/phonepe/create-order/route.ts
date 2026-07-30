import { NextResponse } from 'next/server';
import { StandardCheckoutClient, Env, StandardCheckoutPayRequest } from '@phonepe-pg/pg-sdk-node';

export async function POST(req) {
  try {
    // 1. Frontend ya Postman se data receive karna
    const body = await req.json();
    const { amount } = body;

    // Basic Validation
    if (!amount) {
      return NextResponse.json({ 
        success: false, 
        message: "Amount bhejna zaroori hai!" 
      }, { status: 400 });
    }

    // 2. HARDCODED CREDENTIALS
    const clientId = "M22HB2X34YFCL"; 
    const clientSecret = "7281b5ae-75ca-4a3e-8a06-3db006a91ec7"; 
    const clientVersion = 1; 
    
    // Yahan SANDBOX hi rakha hai kyunki keys production ki nahi hain
    const env = Env.SANDBOX; 

    // 3. Client Initialize Karna
    const client = StandardCheckoutClient.getInstance(
      clientId, 
      clientSecret, 
      clientVersion, 
      env
    );

    // 4. Order ki Details Set Karna
    const merchantOrderId = `TEST_ORDER_${Date.now()}`;
    const orderAmount = amount * 100; // Paise mein convert kiya
    const redirectUrl = "https://viazo.in/api/payment-status";

    // 5. Payment Request Build Karna
    const request = StandardCheckoutPayRequest.builder() 
      .merchantOrderId(merchantOrderId)
      .amount(orderAmount)
      .redirectUrl(redirectUrl)
      .build();

    // 6. PhonePe Server ko Request Bhejna
    const response = await client.pay(request);

    // 7. Response Browser/Postman ko bhejna
    return NextResponse.json({
      success: true,
      message: "Order successfully ban gaya!",
      fullResponse: response 
    });

  } catch (error) {
    console.error("SDK Error:", error);
    return NextResponse.json({ 
      success: false, 
      message: "Kuch gadbad hui!",
      error: error.message 
    }, { status: 500 });
  }
}