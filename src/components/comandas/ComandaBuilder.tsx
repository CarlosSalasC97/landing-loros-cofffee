"use client";

import { useState, useTransition } from "react";
import { MenuPicker } from "@/components/order/MenuPicker";
import { OrderItemList } from "@/components/order/OrderItemList";
import { Chip } from "@/components/ui/Chip";
import { fieldLabelClasses } from "@/components/ui/fieldStyles";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { TextField } from "@/components/ui/TextField";
import { registerComanda, type ComandaState } from "@/controllers/comandaController";
import { comandaPaymentMethods } from "@/data/comandas";
import { CUSTOMER_NAME_MAX_LENGTH } from "@/data/orderMenu";
import { formatPrice } from "@/lib/format";
import { calculateOrderTotal } from "@/lib/order";
import type { OrderItem, OrderSelection } from "@/types/order";

export function ComandaBuilder() {
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [items, setItems] = useState<OrderItem[]>([]);
  const [state, setState] = useState<ComandaState>({});
  const [isPending, startTransition] = useTransition();

  const addItem = (productId: string, selection: OrderSelection) => {
    setState({});
    setItems((current) => [...current, { id: crypto.randomUUID(), productId, selection, quantity: 1 }]);
  };

  const changeQuantity = (itemId: string, step: number) =>
    setItems((current) =>
      current
        .map((item) => (item.id === itemId ? { ...item, quantity: item.quantity + step } : item))
        .filter((item) => item.quantity > 0),
    );

  const save = () =>
    startTransition(async () => {
      const result = await registerComanda({ customer, paymentMethod, items, phone });
      setState(result);
      if (!result.success) return;
      setCustomer("");
      setPhone("");
      setPaymentMethod("");
      setItems([]);
    });

  return (
    <div className="flex flex-col gap-5">
      <TextField
        label="Cliente"
        name="customer"
        type="text"
        maxLength={CUSTOMER_NAME_MAX_LENGTH}
        value={customer}
        onChange={(event) => setCustomer(event.target.value)}
      />
      <TextField
        label="Teléfono de la tarjeta (opcional)"
        name="phone"
        type="tel"
        inputMode="numeric"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <MenuPicker onAdd={addItem} />
      {items.length > 0 && (
        <section aria-label="Comanda" className="rounded-card bg-white p-4">
          <OrderItemList items={items} onChangeQuantity={changeQuantity} />
          <p className="flex justify-between border-t border-cream-dark pt-3 text-xl font-bold text-brown">
            <span>Total</span>
            <span>{formatPrice(calculateOrderTotal(items))}</span>
          </p>
        </section>
      )}
      <div className="flex flex-col gap-2">
        <span className={fieldLabelClasses}>Forma de pago</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Forma de pago">
          {comandaPaymentMethods.map(({ value, label }) => (
            <Chip key={value} compact selected={value === paymentMethod} onClick={() => setPaymentMethod(value)}>
              {label}
            </Chip>
          ))}
        </div>
      </div>
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      {state.warnings?.map((warning) => (
        <p key={warning} role="status" className="rounded-photo bg-cream-dark px-4 py-3 text-sm font-semibold text-brown">
          {warning}
        </p>
      ))}
      <button
        type="button"
        onClick={save}
        disabled={isPending || items.length === 0}
        className="min-h-12 cursor-pointer rounded-full bg-orange px-6 font-bold text-black hover:bg-orange-light disabled:pointer-events-none disabled:opacity-60"
      >
        {isPending ? "Guardando…" : "Registrar comanda"}
      </button>
    </div>
  );
}
