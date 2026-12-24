import { fieldLabelClasses } from "@/components/ui/fieldStyles";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import type { OrderGroup } from "@/types/order";

interface OptionGroupProps {
  group: OrderGroup;
  selected: string[];
  onToggle: (label: string) => void;
}

function describeLimit({ max, required, additionalPrice }: OrderGroup): string {
  if (additionalPrice) return `1 incluido, cada adicional ${formatPrice(additionalPrice)}`;
  if (required) return "elige 1";
  return max ? `máximo ${max}` : "los que quieras";
}

export function OptionGroup({ group, selected, onToggle }: OptionGroupProps) {
  const isSingle = group.max === 1;
  const isFull = !isSingle && selected.length >= (group.max ?? Infinity);

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cn(fieldLabelClasses, "mb-2")}>
        {group.label}{" "}
        <span className="font-normal normal-case tracking-normal text-muted">· {describeLimit(group)}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {group.options.map(({ label, price }) => {
          const isChecked = selected.includes(label);

          return (
            <label
              key={label}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-cream-dark bg-white px-4 text-sm font-semibold text-brown transition-colors duration-200 hover:border-orange has-checked:border-brown has-checked:bg-brown has-checked:text-cream has-disabled:cursor-not-allowed has-disabled:opacity-40 has-focus-visible:outline-3 has-focus-visible:outline-orange"
            >
              {/* Casillas también para una sola opción: permiten quitar una elección opcional. */}
              <input
                type="checkbox"
                checked={isChecked}
                disabled={isFull && !isChecked}
                onChange={() => onToggle(label)}
                className="sr-only"
              />
              {label}
              {price !== undefined && <span className="text-xs font-normal opacity-75">{formatPrice(price)}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
