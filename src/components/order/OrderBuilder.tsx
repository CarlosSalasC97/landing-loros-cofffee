"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { orderCategories, orderProducts } from "@/data/orderMenu";
import { findProduct } from "@/lib/order";
import { addOrderItem, useOrderItems } from "@/lib/orderStore";
import type { OrderCategoryId, OrderSelection } from "@/types/order";
import { CustomerNameForm } from "./CustomerNameForm";
import { OrderSummary } from "./OrderSummary";
import { ProductForm } from "./ProductForm";

export function OrderBuilder() {
  const [customerName, setCustomerName] = useState("");
  const [isNameConfirmed, setIsNameConfirmed] = useState(false);
  const [categoryId, setCategoryId] = useState<OrderCategoryId>();
  const [productId, setProductId] = useState("");
  const categoryProducts = orderProducts.filter((item) => item.category === categoryId);
  const product = findProduct(productId);
  const items = useOrderItems();

  const confirmName = (name: string) => {
    setCustomerName(name);
    setIsNameConfirmed(true);
  };

  const selectCategory = (id: OrderCategoryId) => {
    const isDeselecting = id === categoryId;
    const [first, ...others] = orderProducts.filter((item) => item.category === id);
    setCategoryId(isDeselecting ? undefined : id);
    setProductId(isDeselecting || others.length ? "" : first.id);
  };

  // Quitar el producto desmonta su formulario, y con él se descarta lo que se había marcado.
  const toggleProduct = (id: string) => setProductId((current) => (current === id ? "" : id));

  const addToOrder = (selection: OrderSelection) => {
    addOrderItem(productId, selection);
    setCategoryId(undefined);
    setProductId("");
  };

  return (
    <div className="mx-auto w-full max-w-lg rounded-card border-[3px] border-orange bg-cream p-6 shadow-2xl sm:p-8">
      {isNameConfirmed ? (
        <div className="flex flex-col gap-5">
          <h2 className="text-[28px] text-brown">{customerName}, ¿qué se te antoja?</h2>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Elegir categoría">
            {orderCategories.map((category) => (
              <Chip
                key={category.id}
                compact
                selected={category.id === categoryId}
                onClick={() => selectCategory(category.id)}
              >
                {category.label}
              </Chip>
            ))}
          </div>
          {categoryProducts.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Elegir producto">
              {categoryProducts.map((item) => (
                <Chip key={item.id} selected={item.id === productId} onClick={() => toggleProduct(item.id)}>
                  {item.label}
                </Chip>
              ))}
            </div>
          )}
          {product && <ProductForm key={product.id} product={product} onAdd={addToOrder} />}
          {items.length > 0 && <OrderSummary customerName={customerName} items={items} />}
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
