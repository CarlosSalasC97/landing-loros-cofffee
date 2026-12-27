"use client";

import { useActionState, type FormEvent } from "react";
import { FormError } from "@/components/ui/FormError";
import { removeRecipeItem, type RemoveRecipeItemState } from "@/controllers/recipeController";

const initialState: RemoveRecipeItemState = {};

interface RemoveRecipeItemButtonProps {
  productId: number;
  productName: string;
  supplyId: number;
  supplyName: string;
}

export function RemoveRecipeItemButton({ productId, productName, supplyId, supplyName }: RemoveRecipeItemButtonProps) {
  const [state, formAction, isPending] = useActionState(removeRecipeItem, initialState);

  const confirmRemoval = (event: FormEvent<HTMLFormElement>) => {
    if (!window.confirm(`¿Quitar "${supplyName}" de la receta de ${productName}?`)) event.preventDefault();
  };

  return (
    <form action={formAction} onSubmit={confirmRemoval} className="flex flex-col items-end gap-1">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="supplyId" value={supplyId} />
      <button
        type="submit"
        disabled={isPending}
        aria-label={`Quitar ${supplyName} de ${productName}`}
        className="min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold text-red transition-colors duration-200 hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60"
      >
        {isPending ? "Quitando…" : "Quitar"}
      </button>
      <FormError message={state.error} />
    </form>
  );
}
