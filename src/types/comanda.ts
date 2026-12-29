import type { OrderItem } from "@/types/order";

export type CollectedMethod = "efectivo" | "sinpe";

export type ComandaPaymentMethod = CollectedMethod | "credito";

export interface ComandaLine {
  product: string;
  detail: string;
  quantity: number;
  unitPrice: number;
}

export interface NewComandaLine extends ComandaLine {
  /** Nombres en la tabla `productos` cuyas recetas descuentan insumos: el producto y sus opciones. */
  recipeProducts: string[];
}

export interface NewComanda {
  date: string;
  customer: string;
  paymentMethod: ComandaPaymentMethod;
  total: number;
  lines: NewComandaLine[];
  loyaltyPhone: string | null;
}

export interface Comanda extends Omit<NewComanda, "lines" | "loyaltyPhone"> {
  lines: ComandaLine[];
  id: number;
  number: number;
  paidOn: string | null;
  paidWith: CollectedMethod | null;
  isVoided: boolean;
}

export interface ComandaInput {
  customer: string;
  paymentMethod: string;
  items: OrderItem[];
  phone: string;
}
