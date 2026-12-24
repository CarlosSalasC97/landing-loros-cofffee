import { useSyncExternalStore } from "react";
import type { OrderItem, OrderSelection } from "@/types/order";

// sessionStorage: el pedido sobrevive al navegar o recargar, pero no queda para el siguiente cliente del mismo equipo.
const STORAGE_KEY = "loros-pedido";
const EMPTY_ORDER: OrderItem[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedItems = EMPTY_ORDER;

function readItems(): OrderItem[] {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = raw ? (JSON.parse(raw) as OrderItem[]) : EMPTY_ORDER;
  }
  return cachedItems;
}

function writeItems(items: OrderItem[]): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function addOrderItem(productId: string, selection: OrderSelection): void {
  writeItems([...readItems(), { id: crypto.randomUUID(), productId, selection, quantity: 1 }]);
}

export function changeItemQuantity(itemId: string, step: number): void {
  const items = readItems().map((item) => (item.id === itemId ? { ...item, quantity: item.quantity + step } : item));
  writeItems(items.filter((item) => item.quantity > 0));
}

export function clearOrder(): void {
  writeItems(EMPTY_ORDER);
}

export function useOrderItems(): OrderItem[] {
  return useSyncExternalStore(subscribe, readItems, () => EMPTY_ORDER);
}
