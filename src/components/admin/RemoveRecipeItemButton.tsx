"use client";

import { useActionState } from "react";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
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
  const [state, formAction] = useActionState(removeRecipeItem, initialState);

  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="supplyId" value={supplyId} />
      <ConfirmSubmitButton
        pendingLabel="Quitando…"
        ariaLabel={`Quitar ${supplyName} de ${productName}`}
        title="¿Quitar de la receta?"
        message={`"${supplyName}" dejará de formar parte de la receta de ${productName}.`}
        confirmLabel="Quitar"
        className="min-h-10 cursor-pointer rounded-full px-3 text-sm font-bold text-red transition-colors duration-200 hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60"
      >
        Quitar
      </ConfirmSubmitButton>
      <FormError message={state.error} />
    </form>
  );
}
