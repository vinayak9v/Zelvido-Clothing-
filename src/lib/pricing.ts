import db from "./db";

export type PricedItem = {
  productId: number;
  quantity: number;
  price: number;
  size: string | null;
  color: string | null;
};

// Cart items ka price/quantity kabhi client se trust nahi karna — devtools se
// request body edit karke koi bhi order total manipulate kar sakta hai.
// Yeh function DB se actual product price nikal ke total dobara calculate karta hai.
export async function priceItems(
  items: any[]
): Promise<{ total: number; items: PricedItem[] } | { error: string }> {
  const productIds = [...new Set(items.map((item) => Number(item.productId)))];

  if (productIds.length === 0 || productIds.some((id) => !Number.isFinite(id))) {
    return { error: "Invalid product in cart" };
  }

  const [products]: any = await db.query(
    `SELECT id, price, discountPrice FROM product WHERE id IN (?)`,
    [productIds]
  );

  const priceById = new Map<number, number>(
    products.map((p: any) => [p.id, Number(p.discountPrice ?? p.price)])
  );

  let total = 0;
  const pricedItems: PricedItem[] = [];

  for (const item of items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    const unitPrice = priceById.get(productId);

    if (unitPrice === undefined) {
      return { error: `Product ${productId} not found` };
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return { error: "Invalid quantity" };
    }

    total += unitPrice * quantity;
    pricedItems.push({
      productId,
      quantity,
      price: unitPrice,
      size: item.size || null,
      color: item.color || null,
    });
  }

  return { total, items: pricedItems };
}
