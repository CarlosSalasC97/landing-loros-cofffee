import { supplyLimits } from "@/data/supplies";
import { AMOUNT_PATTERN } from "@/lib/formData";
import type { PurchasedSupply } from "@/types/accounting";

export const supplyLineNames = (line: number) => ({ supply: `insumo-${line}`, quantity: `cantidad-${line}` });

export function supplyLineFields(maxLines: number): string[] {
  return Array.from({ length: maxLines }, (_, line) => Object.values(supplyLineNames(line))).flat();
}

export function countFilledLines(values: Record<string, string>, maxLines: number): number {
  return Array.from({ length: maxLines }, (_, line) => supplyLineNames(line)).reduce(
    (count, { supply, quantity }, line) => (values[supply] || values[quantity] ? line + 1 : count),
    1,
  );
}

export function parseSupplyLines(values: Record<string, string>, maxLines: number): PurchasedSupply[] | null {
  const supplies: PurchasedSupply[] = [];
  for (let line = 0; line < maxLines; line++) {
    const names = supplyLineNames(line);
    const supply = values[names.supply];
    const quantity = values[names.quantity];
    if (!supply && !quantity) continue;
    const supplyId = Number(supply);
    const amount = Number(quantity);
    const isValidLine =
      Number.isSafeInteger(supplyId) && supplyId > 0 && AMOUNT_PATTERN.test(quantity) && amount > 0 && amount <= supplyLimits.stockMax;
    if (!isValidLine) return null;
    supplies.push({ supplyId, quantity: amount });
  }
  return supplies;
}
