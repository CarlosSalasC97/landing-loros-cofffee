"use client";

import { useState } from "react";
import { addOrderItem, clearOrder, useOrderItems } from "@/lib/orderStore";
import { CustomerNameForm } from "./CustomerNameForm";
import { MenuPicker } from "./MenuPicker";
import { OrderSummary } from "./OrderSummary";

export function OrderBuilder() {
  const [customerName, setCustomerName] = useState("");
  const [isNameConfirmed, setIsNameConfirmed] = useState(false);
  const items = useOrderItems();

  const confirmName = (name: string) => {
    setCustomerName(name);
    setIsNameConfirmed(true);
  };

  const startNewOrder = () => {
    clearOrder();
    setCustomerName("");
    setIsNameConfirmed(false);
  };

  return (
    <div className="mx-auto w-full max-w-lg rounded-card border-[3px] border-orange bg-cream p-6 shadow-2xl sm:p-8">
      {isNameConfirmed ? (
        <div className="flex flex-col gap-5">
          <h2 className="text-[28px] text-brown">{customerName}, ¿qué se te antoja?</h2>
          <MenuPicker onAdd={addOrderItem} />
          {items.length > 0 && <OrderSummary customerName={customerName} items={items} onSend={startNewOrder} />}
          <button
            type="button"
            onClick={() => setIsNameConfirmed(false)}
            className="cursor-pointer text-sm font-semibold text-muted underline"
          >
            Cambiar nombre
          </button>
        </div>
      ) : (
        <CustomerNameForm initialName={customerName} onConfirm={confirmName} />
      )}
    </div>
  );
}
