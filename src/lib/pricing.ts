export const TAX_RATE = 0.13;

export function subtotalCents(items: { price: number; quantity: number }[]) {
  return items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0
  );
}

export function calculateOrderTotals(items: { price: number; quantity: number }[]) {
  const subCents = subtotalCents(items);
  const taxCents = Math.round(subCents * TAX_RATE);
  const totalCents = subCents + taxCents;

  return {
    subtotal: subCents / 100,
    taxAmount: taxCents / 100,
    total: totalCents / 100,
    subtotalCents: subCents,
    taxCents,
    totalCents,
  };
}
