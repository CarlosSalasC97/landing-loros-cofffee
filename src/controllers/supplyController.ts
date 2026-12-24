"use server";

import { redirect } from "next/navigation";
import { supplyLimits, supplyUnits } from "@/data/supplies";
import { readField } from "@/lib/formData";
import { getSession } from "@/lib/session";
import { createSupply } from "@/models/supplyModel";

export interface RegisterSupplyState {
  error?: string;
  success?: string;
  values?: { name: string; unit: string; stock: string };
}

function isValidStock(stock: number): boolean {
  return Number.isFinite(stock) && stock >= 0 && stock <= supplyLimits.stockMax;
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

  return { success: `Insumo "${values.name}" registrado.` };
}
