import { collectedMethods, comandaLimits } from "@/data/comandas";
import { findRecipeProducts } from "@/data/menuRecipes";
import { calculateTotal, describeSelection, findMissingGroup, findProduct } from "@/lib/order";
import type { CollectedMethod, Comanda, ComandaLine, NewComandaLine } from "@/types/comanda";
import type { OrderItem } from "@/types/order";

function isValidItem({ productId, selection, quantity }: OrderItem): boolean {
  const product = findProduct(productId);
  if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > comandaLimits.quantityMax) return false;
  if (findMissingGroup(product, selection)) return false;
  return Object.entries(selection).every(([groupId, labels]) => {
    const group = product.groups.find(({ id }) => id === groupId);
    if (!group || new Set(labels).size !== labels.length || labels.length > (group.max ?? labels.length)) return false;
    return labels.every((label) => group.options.some((option) => option.label === label));
  });
}

/** Los precios salen del menú, nunca de lo que envía el navegador. Devuelve null si algo no existe en el menú. */
export function buildComandaLines(items: OrderItem[]): NewComandaLine[] | null {
  if (items.length === 0 || items.length > comandaLimits.linesMax || !items.every(isValidItem)) return null;
  return items.map((item) => {
    const product = findProduct(item.productId)!;
    return {
      product: product.label,
      detail: describeSelection(item).join(" · "),
      quantity: item.quantity,
      unitPrice: calculateTotal(product, item.selection),
      recipeProducts: findRecipeProducts(item),
    };
  });
}

export function calculateComandaTotal(lines: ComandaLine[]): number {
  return lines.reduce((total, { quantity, unitPrice }) => total + quantity * unitPrice, 0);
}

export interface DaySummary {
  collected: Array<{ method: CollectedMethod; label: string; amount: number }>;
  collectedTotal: number;
  creditTotal: number;
}

/** Lo cobrado en el día: ventas de contado de la fecha más los créditos que se pagaron esa fecha. */
export function summarizeDay(date: string, comandas: Comanda[]): DaySummary {
  const active = comandas.filter(({ isVoided }) => !isVoided);
  const sum = (list: Comanda[]) => list.reduce((total, comanda) => total + comanda.total, 0);
  const collected = collectedMethods.map(({ value, label }) => ({
    method: value,
    label,
    amount: sum(
      active.filter((comanda) =>
        comanda.paymentMethod === "credito"
          ? comanda.paidOn === date && comanda.paidWith === value
          : comanda.date === date && comanda.paymentMethod === value,
      ),
    ),
  }));
  return {
    collected,
    collectedTotal: collected.reduce((total, { amount }) => total + amount, 0),
    creditTotal: sum(active.filter((comanda) => comanda.date === date && comanda.paymentMethod === "credito")),
  };
}
