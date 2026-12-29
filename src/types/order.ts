export interface OrderOption {
  label: string;
  /** En colones. */
  price?: number;
}

export interface OrderGroup {
  id: string;
  label: string;
  options: OrderOption[];
  /** Sin valor, el cliente puede elegir todas las que quiera. */
  max?: number;
  required?: boolean;
  /** La primera elección va incluida; cada una de las siguientes suma este monto en colones. */
  additionalPrice?: number;
}

export type OrderCategoryId = "bakery" | "cold-drinks" | "hot-drinks";

export interface OrderCategory {
  id: OrderCategoryId;
  label: string;
}

export interface OrderProduct {
  id: string;
  category: OrderCategoryId;
  label: string;
  basePrice?: number;
  groups: OrderGroup[];
}

/** Opciones elegidas, por id de grupo. */
export type OrderSelection = Record<string, string[]>;

export interface Customer {
  name: string;
  phone: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  selection: OrderSelection;
  quantity: number;
}
