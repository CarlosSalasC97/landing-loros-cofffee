import { useState, type FormEvent } from "react";
import { formatPrice } from "@/lib/format";
import { calculateTotal, findMissingGroup, toggleOption } from "@/lib/order";
import type { OrderProduct, OrderSelection } from "@/types/order";
import { primaryButtonClasses } from "./buttonStyles";
import { OptionGroup } from "./OptionGroup";

interface ProductFormProps {
  product: OrderProduct;
  onAdd: (selection: OrderSelection) => void;
}

export function ProductForm({ product, onAdd }: ProductFormProps) {
  const [selection, setSelection] = useState<OrderSelection>({});
  const missingGroup = findMissingGroup(product, selection);
  const total = calculateTotal(product, selection);

  const addToOrder = (event: FormEvent) => {
    event.preventDefault();
    if (!missingGroup) onAdd(selection);
  };

  return (
    <form onSubmit={addToOrder} className="flex flex-col gap-5">
      {product.groups.map((group) => (
        <OptionGroup
          key={group.id}
          group={group}
          selected={selection[group.id] ?? []}
          onToggle={(label) =>
            setSelection((current) => ({ ...current, [group.id]: toggleOption(group, current[group.id] ?? [], label) }))
          }
        />
      ))}

      <button type="submit" disabled={Boolean(missingGroup)} className={primaryButtonClasses}>
        {missingGroup ? `Elige: ${missingGroup.label.toLowerCase()}` : `Agregar al pedido · ${formatPrice(total)}`}
      </button>
    </form>
  );
}
