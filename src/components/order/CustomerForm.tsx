import { useState, useTransition, type FormEvent } from "react";
import { FormError } from "@/components/ui/FormError";
import { TextField } from "@/components/ui/TextField";
import { CUSTOMER_NAME_MAX_LENGTH } from "@/data/orderMenu";
import { normalizePhone } from "@/lib/phone";
import type { Customer } from "@/types/order";
import { primaryButtonClasses } from "./buttonStyles";

interface CustomerFormProps {
  initialCustomer: Customer;
  onConfirm: (customer: Customer) => Promise<void>;
}

export function CustomerForm({ initialCustomer, onConfirm }: CustomerFormProps) {
  const [name, setName] = useState(initialCustomer.name);
  const [phone, setPhone] = useState(initialCustomer.phone);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const trimmedName = name.trim();

  const confirmCustomer = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmedName) return;
    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) {
      setError("Escribe un número de celular de 8 dígitos.");
      return;
    }
    setError(undefined);
    startTransition(() => onConfirm({ name: trimmedName, phone: normalizedPhone }));
  };

  return (
    <form onSubmit={confirmCustomer} className="flex flex-col gap-4" noValidate>
      <h2 className="text-[28px] text-brown">¿Quién está pidiendo?</h2>
      <TextField
        label="Tu nombre"
        name="name"
        type="text"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={CUSTOMER_NAME_MAX_LENGTH}
        autoComplete="given-name"
        placeholder="Escribe tu nombre"
      />
      <TextField
        label="Tu teléfono"
        name="phone"
        type="tel"
        inputMode="numeric"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        autoComplete="tel-national"
        placeholder="Tu número de celular"
        hasError={Boolean(error)}
      />
      <FormError message={error} />
      <button type="submit" disabled={!trimmedName || isPending} className={primaryButtonClasses}>
        {isPending ? "Revisando tu tarjeta…" : "Continuar"}
      </button>
    </form>
  );
}
