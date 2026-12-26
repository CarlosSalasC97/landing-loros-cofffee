import type { NextRequest } from "next/server";
import writeXlsxFile from "write-excel-file/node";
import { requireStaff } from "@/lib/adminAccess";
import { buildComandaSheet } from "@/lib/comandaWorkbook";
import { resolveDate } from "@/lib/dates";
import { xlsxResponse } from "@/lib/xlsxResponse";
import { listComandasByDate } from "@/models/comandaModel";

export async function GET(request: NextRequest): Promise<Response> {
  await requireStaff();
  const date = resolveDate(request.nextUrl.searchParams.get("fecha"));
  const comandas = await listComandasByDate(date);
  const sheet = buildComandaSheet(comandas.filter((comanda) => comanda.date === date));
  return xlsxResponse(await writeXlsxFile([sheet]).toBuffer(), `ventas-${date}.xlsx`);
}
