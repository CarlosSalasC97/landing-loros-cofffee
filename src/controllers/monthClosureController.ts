"use server";

import { revalidatePath } from "next/cache";
import { ACCOUNTING_PATH } from "@/data/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday, isValidMonth } from "@/lib/dates";
import { readField } from "@/lib/formData";
import { deleteMonthClosure, saveMonthClosure } from "@/models/monthClosureModel";

export async function closeMonth(formData: FormData): Promise<void> {
  const { userId } = await requireAdmin();
  const month = readField(formData, "month");
  if (!isValidMonth(month) || month >= getToday().slice(0, 7)) return;
  await saveMonthClosure(month, userId);
  revalidatePath(ACCOUNTING_PATH, "layout");
}

export async function reopenMonth(formData: FormData): Promise<void> {
  await requireAdmin();
  const month = readField(formData, "month");
  if (!isValidMonth(month)) return;
  await deleteMonthClosure(month);
  revalidatePath(ACCOUNTING_PATH, "layout");
}
