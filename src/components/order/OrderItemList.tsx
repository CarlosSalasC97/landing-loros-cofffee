import { formatPrice } from "@/lib/format";
import { calculateItemTotal, describeSelection, findProduct } from "@/lib/order";
import type { OrderItem } from "@/types/order";

const quantityButtonClasses =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-cream-dark text-lg font-bold text-brown hover:border-orange";

interface OrderItemListProps {
  items: OrderItem[];
  onChangeQuantity: (itemId: string, step: number) => void;
}

export function OrderItemList({ items, onChangeQuantity }: OrderItemListProps) {
  return (
    <ul className="flex flex-col divide-y divide-cream-dark">
      {items.map((item) => {
        const label = findProduct(item.productId)?.label;

        return (
          <li key={item.id} className="flex flex-col gap-2 py-3">
            <div className="flex justify-between gap-3 font-bold text-brown">
              <span>{label}</span>
              <span>{formatPrice(calculateItemTotal(item))}</span>
            </div>
            <p className="text-sm text-muted">{describeSelection(item).join(" · ")}</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onChangeQuantity(item.id, -1)}
                aria-label={item.quantity === 1 ? `Quitar ${label}` : `Restar ${label}`}
                className={quantityButtonClasses}
              >
                −
              </button>
              <span aria-live="polite" className="min-w-6 text-center font-bold">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => onChangeQuantity(item.id, 1)}
                aria-label={`Sumar ${label}`}
                className={quantityButtonClasses}
              >
                +
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
