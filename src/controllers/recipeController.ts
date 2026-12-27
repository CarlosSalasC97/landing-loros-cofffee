"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { RECIPES_PATH, recipeLinesMax } from "@/data/recipes";
import { readField, readValues } from "@/lib/formData";
import { getSession } from "@/lib/session";
import { parseSupplyLines, supplyLineFields } from "@/lib/supplyLines";
import { createRecipeItems, deleteRecipeItem, listRecipeSupplyIds } from "@/models/recipeModel";

export interface RegisterRecipeState {
  error?: string;
  success?: string;
  values?: Record<string, string>;
  savedAt?: number;
}

export interface RemoveRecipeItemState {
  error?: string;
}

export async function removeRecipeItem(
  _previousState: RemoveRecipeItemState,
  formData: FormData,
): Promise<RemoveRecipeItemState> {
  if (!(await getSession())) redirect("/login");

  const productId = Number(readField(formData, "productId"));
  const supplyId = Number(readField(formData, "supplyId"));
  if (![productId, supplyId].every((id) => Number.isSafeInteger(id) && id > 0)) return { error: "Recarga la página." };

  try {
    await deleteRecipeItem(productId, supplyId);
  } catch (error) {
    console.error("Error al quitar el insumo de la receta:", error);
    return { error: "No pudimos quitar el insumo. Intenta de nuevo." };
  }
  revalidatePath(RECIPES_PATH);
  return {};
}

export async function registerRecipe(
  _previousState: RegisterRecipeState,
  formData: FormData,
): Promise<RegisterRecipeState> {
  if (!(await getSession())) redirect("/login");

  const values = readValues(formData, ["productId", ...supplyLineFields(recipeLinesMax)]);
  const productId = Number(values.productId);
  const items = parseSupplyLines(values, recipeLinesMax);

  if (!Number.isInteger(productId) || productId <= 0) return { error: "Elige un producto.", values };
  if (!items) return { error: "Cada insumo necesita su cantidad, mayor que cero y con máximo dos decimales.", values };
  if (items.length === 0) return { error: "Agrega al menos un insumo.", values };
  if (new Set(items.map(({ supplyId }) => supplyId)).size < items.length) {
    return { error: "Hay un insumo repetido en la lista.", values };
  }

  try {
    const registered = new Set(await listRecipeSupplyIds(productId));
    if (items.some(({ supplyId }) => registered.has(supplyId))) {
      return { error: "Alguno de esos insumos ya está en la receta de este producto.", values };
    }
    await createRecipeItems(productId, items);
  } catch (error) {
    console.error("Error al registrar la receta:", error);
    return { error: "No pudimos guardar la receta. Intenta de nuevo.", values };
  }

  revalidatePath(RECIPES_PATH);
  // Se conserva el producto para seguir agregando sus demás insumos.
  return { success: "Insumos agregados a la receta.", values: { productId: values.productId }, savedAt: Date.now() };
}
