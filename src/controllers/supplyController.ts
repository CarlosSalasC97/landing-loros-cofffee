"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SUPPLIES_PATH, supplyLimits, supplyUnits } from "@/data/supplies";
import { readField } from "@/lib/formData";
import { getSession } from "@/lib/session";
import { createSupply, updateSupply } from "@/models/supplyModel";

export interface RegisterSupplyState {
  error?: string;
  success?: string;
  values?: { name: string; unit: string; stock: string };
}

function isValidStock(stock: number): boolean {
  return Number.isFinite(stock) && stock >= 0 && stock <= supplyLimits.stockMax;
}

export interface EditSupplyState {
  error?: string;
  success?: string;
}

function parseOptionalAmount(value: string, max: number): number | null | undefined {
  if (!value) return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 && amount <= max ? amount : undefined;
}

export async function registerSupply(
  _previousState: RegisterSupplyState,
  formData: FormData,
): Promise<RegisterSupplyState> {
  if (!(await getSession())) redirect("/login");

  const values = {
    name: readField(formData, "name"),
    unit: readField(formData, "unit"),
    stock: readField(formData, "stock"),
  };
  const stock = Number(values.stock);

  if (!values.name || values.name.length > supplyLimits.nameMaxLength) {
    return { error: "Escribe el nombre del insumo.", values };
  }
  if (!supplyUnits.includes(values.unit)) {
    return { error: "Elige una unidad.", values };
  }
  if (!values.stock || !isValidStock(stock)) {
    return { error: "Escribe una existencia válida (0 o más).", values };
  }

  try {
    await createSupply({ name: values.name, unit: values.unit, stock });
  } catch (error) {
    console.error("Error al registrar el insumo:", error);
    return { error: "No pudimos registrar el insumo. Intenta de nuevo.", values };
  }

  revalidatePath(SUPPLIES_PATH);
  return { success: `Insumo "${values.name}" registrado.` };
}

export async function editSupply(_previousState: EditSupplyState, formData: FormData): Promise<EditSupplyState> {
  if (!(await getSession())) redirect("/login");

  const id = Number(readField(formData, "supplyId"));
  const unit = readField(formData, "unit");
  const stockValue = readField(formData, "stock");
  const stock = Number(stockValue);
  const price = parseOptionalAmount(readField(formData, "price"), supplyLimits.priceMax);
  const priceQuantity = parseOptionalAmount(readField(formData, "priceQuantity"), supplyLimits.stockMax);

  if (!Number.isSafeInteger(id) || id <= 0 || !supplyUnits.includes(unit)) return { error: "Recarga la página." };
  if (!stockValue || !isValidStock(stock)) return { error: "Escribe una existencia válida (0 o más)." };
  if (price === undefined || priceQuantity === undefined) return { error: "El precio y la cantidad deben ser mayores que cero." };
  if ((price === null) !== (priceQuantity === null)) return { error: "Escribe el precio y la cantidad que trae, o deja ambos vacíos." };

  try {
    await updateSupply({ id, unit, stock, price, priceQuantity });
  } catch (error) {
    console.error("Error al editar el insumo:", error);
    return { error: "No pudimos guardar. Intenta de nuevo." };
  }
  revalidatePath(SUPPLIES_PATH);
  return { success: "Guardado." };
}
