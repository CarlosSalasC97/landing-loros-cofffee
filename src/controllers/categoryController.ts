"use server";

import { revalidatePath } from "next/cache";
import type { AccountingFormState } from "@/controllers/accountingController";
import { ACCOUNTING_PATH, accountingLimits } from "@/data/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { isReservedCategoryCode, toCategoryCode } from "@/lib/categories";
import { isDuplicateError } from "@/lib/db";
import { readValues } from "@/lib/formData";
import { createExpenseCategory } from "@/models/categoryModel";

const DUPLICATE_MESSAGE = "Ya existe una categoría con ese nombre.";

export async function registerExpenseCategory(
  _previousState: AccountingFormState,
  formData: FormData,
): Promise<AccountingFormState> {
  const { userId } = await requireAdmin();
  const values = readValues(formData, ["name"]);
  const code = toCategoryCode(values.name);

  if (!code || values.name.length > accountingLimits.categoryNameMaxLength) {
    return { error: "Escribe el nombre de la categoría.", values };
  }
  if (isReservedCategoryCode(code)) return { error: DUPLICATE_MESSAGE, values };

  try {
    await createExpenseCategory(code, values.name, userId);
  } catch (error) {
    if (isDuplicateError(error)) return { error: DUPLICATE_MESSAGE, values };
    console.error("Error al guardar la categoría:", error);
    return { error: "No pudimos guardar la categoría. Intenta de nuevo.", values };
  }
  revalidatePath(ACCOUNTING_PATH, "layout");
  return { success: `Categoría "${values.name}" agregada.` };
}
