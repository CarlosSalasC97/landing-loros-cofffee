"use server";

import { redirect } from "next/navigation";
import { PRODUCT_NAME_MAX_LENGTH } from "@/data/catalogLimits";
import { readField } from "@/lib/formData";
import { getSession } from "@/lib/session";
import { createProduct } from "@/models/productModel";

export interface RegisterProductState {
  error?: string;
  success?: string;
  name?: string;
}

export async function registerProduct(
  _previousState: RegisterProductState,
  formData: FormData,
): Promise<RegisterProductState> {
  if (!(await getSession())) redirect("/login");

  const name = readField(formData, "name");
  if (!name || name.length > PRODUCT_NAME_MAX_LENGTH) {
    return { error: "Escribe el nombre del producto.", name };
  }

  try {
    await createProduct(name);
  } catch (error) {
    console.error("Error al registrar el producto:", error);
    return { error: "No pudimos registrar el producto. Intenta de nuevo.", name };
  }

  return { success: `Producto "${name}" registrado.` };
}
