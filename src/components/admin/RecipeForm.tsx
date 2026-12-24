"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import { registerRecipeItem, type RegisterRecipeState } from "@/controllers/recipeController";
import { recipeQuantityLimits } from "@/data/recipes";

const initialState: RegisterRecipeState = {};

interface RecipeFormProps {
  productOptions: SelectOption[];
  supplyOptions: SelectOption[];
}

export function RecipeForm({ productOptions, supplyOptions }: RecipeFormProps) {
  const [state, formAction, isPending] = useActionState(registerRecipeItem, initialState);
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
      <SelectField
        key={`supply-${state.values?.supplyId}`}
        label="Insumo"
        name="supplyId"
        options={supplyOptions}
        placeholder="Elige un insumo"
        defaultValue={state.values?.supplyId ?? ""}
        required
        hasError={hasError}
      />
      <TextField
        label="Cantidad"
        name="quantity"
        type="number"
        inputMode="decimal"
        min={0}
        max={recipeQuantityLimits.max}
        step={recipeQuantityLimits.step}
        placeholder="En la unidad del insumo"
        defaultValue={state.values?.quantity}
        required
        hasError={hasError}
      />
      <FormError message={state.error} />
      <FormSuccess message={state.success} />
      <SubmitButton isPending={isPending} pendingLabel="Guardando…" className="mt-1">
        Agregar a la receta
      </SubmitButton>
    </form>
  );
}
