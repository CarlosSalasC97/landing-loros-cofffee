const colonFormatter = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return colonFormatter.format(amount);
}

const exactColonFormatter = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  minimumFractionDigits: 2,
  trailingZeroDisplay: "stripIfInteger",
});

export function formatAmount(amount: number): string {
  return exactColonFormatter.format(amount);
}
