import type { Cell, Row, Sheet } from "write-excel-file/node";
import { getPaymentLabel } from "@/data/comandas";
import { formatDate } from "@/lib/dates";
import type { Comanda } from "@/types/comanda";

const HEADERS = ["Pedido #", "Fecha", "Nombre", "Producto", "Detalle", "Cant", "Precio", "Monto", "Pago", "Estado"];
const WIDTHS = [10, 14, 22, 20, 46, 8, 12, 12, 16, 12];

const bold = (value: string): Cell => ({ value, fontWeight: "bold" });
const number = (value: number): Cell => ({ value, type: Number, format: "#,##0" });

export function buildComandaSheet(comandas: Comanda[]): Sheet<Buffer> {
  const rows: Row[] = [...comandas].reverse().flatMap((comanda) =>
    comanda.lines.map((line) => [
      number(comanda.number),
      formatDate(comanda.date),
      comanda.customer,
      line.product,
      line.detail,
      number(line.quantity),
      number(line.unitPrice),
      number(line.quantity * line.unitPrice),
      getPaymentLabel(comanda.paymentMethod),
      comanda.isVoided ? "Anulada" : "Vigente",
    ]),
  );
  return { sheet: "Reporte de venta", data: [HEADERS.map(bold), ...rows], columns: WIDTHS.map((width) => ({ width })) };
}
