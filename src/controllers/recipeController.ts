"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { RECIPES_PATH, recipeQuantityLimits } from "@/data/recipes";
import { readField } from "@/lib/formData";
import { getSession } from "@/lib/session";
import { createRecipeItem, hasRecipeItem } from "@/models/recipeModel";

export interface RegisterRecipeState {
  error?: string;
  success?: string;
  values?: { productId?: string; supplyId?: string; quantity?: string };
}

function isValidId(id: number): boolean {
  return Number.isInteger(id) && id > 0;
}

function isValidQuantity(quantity: number): boolean {
  return Number.isFinite(quantity) && quantity > 0 && quantity <= recipeQuantityLimits.max;
}

export async function registerRecipeItem(
  _previousState: RegisterRecipeState,
  formData: FormData,
): Promise<RegisterRecipeState> {
  if (!(await getSession())) redirect("/login");

  const values = {
    productId: readField(formData, "productId"),
    supplyId: readField(formData, "supplyId"),
    quantity: readField(formData, "quantity"),
  };
  const productId = Number(values.productId);
  const supplyId = Number(values.supplyId);
  const quantity = Number(values.quantity);

  if (!isValidId(productId)) return { error: "Elige un producto.", values };
  if (!isValidId(supplyId)) return { error: "Elige un insumo.", values };
  if (!isValidQuantity(quantity)) return { error: "Escribe una cantidad mayor que 0.", values };

  try {
    if (await hasRecipeItem(productId, supplyId)) {
      return { error: "Ese insumo ya está en la receta de este producto.", values };
    }
    await createRecipeItem({ productId, supplyId, quantity });
  } catch (error) {
    console.error("Error al registrar la receta:", error);
    return { error: "No pudimos guardar la receta. Intenta de nuevo.", values };
  }

  revalidatePath(RECIPES_PATH);
  // Se conserva el producto para seguir agregando sus demás insumos.
  return { success: "Insumo agregado a la receta.", values: { productId: values.productId } };
}
