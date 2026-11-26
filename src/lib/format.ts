const colonFormatter = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return colonFormatter.format(amount);
}
