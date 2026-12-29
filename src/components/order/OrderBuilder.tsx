"use client";

import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { rememberExistingCard } from "@/controllers/loyaltyController";
import { addOrderItem, clearOrder, useOrderItems } from "@/lib/orderStore";
import type { Customer } from "@/types/order";
import { CardSignupStep } from "./CardSignupStep";
import { CustomerForm } from "./CustomerForm";
import { MenuPicker } from "./MenuPicker";
import { OrderSummary } from "./OrderSummary";

type OrderStep = "datos" | "registro" | "menu";

const EMPTY_CUSTOMER: Customer = { name: "", phone: "" };

export function OrderBuilder() {
  const [customer, setCustomer] = useState(EMPTY_CUSTOMER);
  const [step, setStep] = useState<OrderStep>("datos");
  const items = useOrderItems();

  const confirmCustomer = async (confirmed: Customer) => {
    // Una falla de la base o de la red nunca debe frenar una venta: ante la duda se sigue al menú.
    const isRegistered = await rememberExistingCard(confirmed.phone).catch(() => true);
    setCustomer(confirmed);
    setStep(isRegistered ? "menu" : "registro");
  };

  const openMenu = (confirmed: Customer) => {
    setCustomer(confirmed);
    setStep("menu");
  };

  const startNewOrder = () => {
    clearOrder();
    setCustomer(EMPTY_CUSTOMER);
    setStep("datos");
  };

  if (step === "registro") {
    return <CardSignupStep customer={customer} onContinue={openMenu} onBack={() => setStep("datos")} />;
  }

  return (
    <Section tone="cream" className="flex-1 via-cream-dark to-cream!">
      <SectionHeading
        as="h1"
        align="center"
        eyebrow="Arma tu pedido"
        title="A tu gusto"
        description="Elige repostería o bebidas, arma tu pedido y envíanoslo por WhatsApp."
      />
      <div className="mx-auto w-full max-w-lg rounded-card border-[3px] border-orange bg-cream p-6 shadow-2xl sm:p-8">
        {step === "datos" && <CustomerForm initialCustomer={customer} onConfirm={confirmCustomer} />}
        {step === "menu" && (
          <div className="flex flex-col gap-5">
            <h2 className="text-[28px] text-brown">{customer.name}, ¿qué se te antoja?</h2>
            <MenuPicker onAdd={addOrderItem} />
            {items.length > 0 && <OrderSummary customer={customer} items={items} onSend={startNewOrder} />}
            <button
              type="button"
              onClick={() => setStep("datos")}
              className="cursor-pointer text-sm font-semibold text-muted underline"
            >
              Cambiar mis datos
            </button>
          </div>
        )}
      </div>
    </Section>
  );
}
