"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { orderCategories, orderProducts } from "@/data/orderMenu";
import { findProduct } from "@/lib/order";
import type { OrderCategoryId, OrderSelection } from "@/types/order";
import { ProductForm } from "./ProductForm";

export function MenuPicker({ onAdd }: { onAdd: (productId: string, selection: OrderSelection) => void }) {
  const [categoryId, setCategoryId] = useState<OrderCategoryId>();
  const [productId, setProductId] = useState("");
  const categoryProducts = orderProducts.filter((item) => item.category === categoryId);
  const product = findProduct(productId);

  const selectCategory = (id: OrderCategoryId) => {
    const isDeselecting = id === categoryId;
    const [first, ...others] = orderProducts.filter((item) => item.category === id);
    setCategoryId(isDeselecting ? undefined : id);
    setProductId(isDeselecting || others.length ? "" : first.id);
  };

  // Quitar el producto desmonta su formulario, y con él se descarta lo que se había marcado.
  const toggleProduct = (id: string) => setProductId((current) => (current === id ? "" : id));

  const add = (selection: OrderSelection) => {
    onAdd(productId, selection);
    setCategoryId(undefined);
    setProductId("");
  };

  return (
    <>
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
      {product && <ProductForm key={product.id} product={product} onAdd={add} />}
    </>
  );
}
