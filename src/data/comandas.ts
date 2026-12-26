import { ADMIN_HOME } from "@/data/adminNav";
import type { CollectedMethod, ComandaPaymentMethod } from "@/types/comanda";

export const COMANDAS_PATH = `${ADMIN_HOME}/comandas`;
export const COMANDA_REPORT_PATH = `${COMANDAS_PATH}/reporte`;
export const CLOSING_NOTE = "Cierre de comandas";

export const collectedMethods: Array<{ value: CollectedMethod; label: string }> = [
  { value: "efectivo", label: "Efectivo" },
  { value: "sinpe", label: "SINPE Móvil" },
];

export const comandaPaymentMethods: Array<{ value: ComandaPaymentMethod; label: string }> = [
  ...collectedMethods,
  { value: "credito", label: "Crédito" },
];

export const comandaLimits = { linesMax: 40, quantityMax: 50 };

export function getPaymentLabel(method: string): string {
  return comandaPaymentMethods.find(({ value }) => value === method)?.label ?? method;
}
