"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { registerRecipe, type RegisterRecipeState } from "@/controllers/recipeController";
import { recipeLinesMax } from "@/data/recipes";
import type { SupplySummary } from "@/models/supplyModel";
import { SupplyLines } from "./SupplyLines";

const initialState: RegisterRecipeState = {};

interface RecipeFormProps {
  productOptions: SelectOption[];
  supplies: SupplySummary[];
}

export function RecipeForm({ productOptions, supplies }: RecipeFormProps) {
  const [state, formAction, isPending] = useActionState(registerRecipe, initialState);
  const hasError = Boolean(state.error);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <SelectField
        // React no reaplica defaultValue en un select tras enviar; la key lo vuelve a montar.
        key={`product-${state.values?.productId}`}
        label="Producto"
        name="productId"
        options={productOptions}
        placeholder="Elige un producto"
        defaultValue={state.values?.productId ?? ""}
        required
        hasError={hasError}
      />
      <SupplyLines key={state.savedAt} supplies={supplies} values={state.values} maxLines={recipeLinesMax} />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Agregar a la receta
      </SubmitButton>
    </form>
  );
}
