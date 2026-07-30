import crypto from "crypto";

const CASHFREE_API_URL = process.env.CASHFREE_ENV === "PROD" 
  ? "https://api.cashfree.com/pg" 
  : "https://sandbox.cashfree.com/pg";

const getHeaders = () => {
  const clientId = process.env.CASHFREE_CLIENT_ID;
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Cashfree environment variables are missing.");
  }

  return {
    "Content-Type": "application/json",
    "x-client-id": clientId,
    "x-client-secret": clientSecret,
    "x-api-version": "2023-08-01",
  };
};

export const createCashfreeOrder = async (payload: any) => {
  const response = await fetch(`${CASHFREE_API_URL}/orders`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to create Cashfree order");
  }
  return data;
};

export const getCashfreeOrder = async (orderId: string) => {
  const response = await fetch(`${CASHFREE_API_URL}/orders/${orderId}`, {
    method: "GET",
    headers: getHeaders(),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch Cashfree order");
  }
  return data;
};

export const verifyWebhookSignature = (
  signature: string,
  rawBody: string,
  timestamp: string
): boolean => {
  const clientSecret = process.env.CASHFREE_CLIENT_SECRET;
  if (!clientSecret) return false;

  const data = timestamp + rawBody;
  const expectedSignature = crypto
    .createHmac("sha256", clientSecret)
    .update(data)
    .digest("base64");

  return expectedSignature === signature;
};