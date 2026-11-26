const colonFormatter = new Intl.NumberFormat("es-CR", {
  style: "currency",
  currency: "CRC",
  maximumFractionDigits: 0,
});

export const PRICE_ON_REQUEST = "Consultar precio";

export function formatPrice(amount?: number): string {
  return amount === undefined ? PRICE_ON_REQUEST : colonFormatter.format(amount);
}
