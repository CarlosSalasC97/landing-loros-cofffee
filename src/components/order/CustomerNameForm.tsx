import { useId, useState, type FormEvent } from "react";
import { fieldControlClasses, fieldLabelClasses } from "@/components/ui/fieldStyles";
import { CUSTOMER_NAME_MAX_LENGTH } from "@/data/orderMenu";
import { primaryButtonClasses } from "./buttonStyles";

interface CustomerNameFormProps {
  initialName: string;
  onConfirm: (name: string) => void;
}

export function CustomerNameForm({ initialName, onConfirm }: CustomerNameFormProps) {
  const id = useId();
  const [name, setName] = useState(initialName);
  const trimmedName = name.trim();

  const confirmName = (event: FormEvent) => {
    event.preventDefault();
    if (trimmedName) onConfirm(trimmedName);
  };

  return (
    <form onSubmit={confirmName} className="flex flex-col gap-4">
      <h2 className="text-[28px] text-brown">¿Quién está pidiendo?</h2>
      <label htmlFor={id} className={fieldLabelClasses}>
        Tu nombre
      </label>
      <input
        id={id}
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={CUSTOMER_NAME_MAX_LENGTH}
        autoComplete="given-name"
        placeholder="Escribe tu nombre"
        className={fieldControlClasses}
      />
      <button type="submit" disabled={!trimmedName} className={primaryButtonClasses}>
        Continuar
      </button>
    </form>
  );
}
