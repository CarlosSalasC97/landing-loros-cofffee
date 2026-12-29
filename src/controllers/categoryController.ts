"use server";

import { revalidatePath } from "next/cache";
import type { AccountingFormState } from "@/controllers/accountingController";
import { ACCOUNTING_PATH, accountingLimits } from "@/data/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { createCategoryCode, hasLettersOrDigits, isCategoryNameTaken } from "@/lib/categories";
import { readField, readValues } from "@/lib/formData";
import {
  createExpenseCategory,
  deleteExpenseCategory,
  listExpenseCategories,
  renameExpenseCategory,
} from "@/models/categoryModel";

async function findNameError(name: string, ownCode?: string): Promise<string | undefined> {
  if (!hasLettersOrDigits(name) || name.length > accountingLimits.categoryNameMaxLength) {
    return "Escribe el nombre de la categoría.";
  }
  if (isCategoryNameTaken(name, await listExpenseCategories(), ownCode)) return "Ya existe una categoría con ese nombre.";
}

export async function registerExpenseCategory(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["name"]);

  try {
    const error = await findNameError(values.name);
    if (error) return { error, values };
    await createExpenseCategory(createCategoryCode(), values.name, userId);
  } catch (error) {
    console.error("Error al guardar la categoría:", error);
    return { error: "No pudimos guardar la categoría. Intenta de nuevo.", values };
  }
  revalidatePath(ACCOUNTING_PATH, "layout");
  return { success: `Categoría "${values.name}" agregada.` };
}

export async function editExpenseCategory(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  await requireAdmin();
  const values = readValues(formData, ["code", "name"]);

  try {
    const error = await findNameError(values.name, values.code);
    if (error) return { error, values };
    await renameExpenseCategory(values.code, values.name);
  } catch (error) {
    console.error("Error al renombrar la categoría:", error);
    return { error: "No pudimos renombrar la categoría. Intenta de nuevo.", values };
  }
  revalidatePath(ACCOUNTING_PATH, "layout");
  return { success: "Nombre guardado." };
}

export async function deleteExpenseCategoryAction(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  await requireAdmin();
  const code = readField(formData, "code");

  try {
    if (!(await deleteExpenseCategory(code))) {
      return { error: "No se puede borrar porque tiene gastos registrados. Sí puedes renombrarla." };
    }
  } catch (error) {
    console.error("Error al borrar la categoría:", error);
    return { error: "No pudimos borrar la categoría. Intenta de nuevo." };
  }
  revalidatePath(ACCOUNTING_PATH, "layout");
  return {};
}
