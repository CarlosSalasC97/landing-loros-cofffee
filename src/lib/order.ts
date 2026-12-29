import { orderProducts } from "@/data/orderMenu";
import { formatPrice } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import type { Customer, OrderGroup, OrderItem, OrderProduct, OrderSelection } from "@/types/order";

export function toggleOption(group: OrderGroup, selected: string[], label: string): string[] {
  if (selected.includes(label)) return selected.filter((item) => item !== label);
  return group.max === 1 ? [label] : [...selected, label];
}

export function findMissingGroup(product: OrderProduct, selection: OrderSelection): OrderGroup | undefined {
  return product.groups.find((group) => group.required && !selection[group.id]?.length);
}

export function findProduct(productId: string): OrderProduct | undefined {
  return orderProducts.find((product) => product.id === productId);
}

function calculateGroupTotal({ options, additionalPrice = 0 }: OrderGroup, selected: string[] = []): number {
  const optionsTotal = options
    .filter((option) => selected.includes(option.label))
    .reduce((total, option) => total + (option.price ?? 0), 0);

  return optionsTotal + Math.max(selected.length - 1, 0) * additionalPrice;
}

export function calculateTotal({ basePrice = 0, groups }: OrderProduct, selection: OrderSelection): number {
  return groups.reduce((total, group) => total + calculateGroupTotal(group, selection[group.id]), basePrice);
}

export function calculateItemTotal({ productId, selection, quantity }: OrderItem): number {
  const product = findProduct(productId);
  return product ? calculateTotal(product, selection) * quantity : 0;
}

export function calculateOrderTotal(items: OrderItem[]): number {
  return items.reduce((total, item) => total + calculateItemTotal(item), 0);
}

export function describeSelection({ productId, selection }: OrderItem): string[] {
  return (findProduct(productId)?.groups ?? [])
    .filter((group) => selection[group.id]?.length)
    .map((group) => `${group.label}: ${selection[group.id].join(", ")}`);
}

export function buildOrderMessage({ name, phone }: Customer, items: OrderItem[]): string {
  const lines = items.flatMap((item) => [
    `${item.quantity} x ${findProduct(item.productId)?.label}`,
    ...describeSelection(item).map((detail) => `   • ${detail}`),
  ]);

  return [
    `¡Hola Loro's Coffee! Soy ${name} y quiero pedir:`,
    `Mi teléfono: ${formatPhone(phone)}`,
    ...lines,
    `Total según menú: ${formatPrice(calculateOrderTotal(items))}`,
  ].join("\n");
}
