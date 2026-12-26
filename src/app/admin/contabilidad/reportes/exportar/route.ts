import type { NextRequest } from "next/server";
import writeXlsxFile from "write-excel-file/node";
import { requireAdmin } from "@/lib/adminAccess";
import { resolveMonth } from "@/lib/dates";
import { buildReportSheets } from "@/lib/reportWorkbook";
import { xlsxResponse } from "@/lib/xlsxResponse";
import { loadMonthlyReport } from "@/models/reportModel";

export async function GET(request: NextRequest): Promise<Response> {
  await requireAdmin();
  const month = resolveMonth(request.nextUrl.searchParams.get("mes"));
  const sheets = buildReportSheets(month, await loadMonthlyReport(month));
  return xlsxResponse(await writeXlsxFile(sheets).toBuffer(), `reportes-${month}.xlsx`);
}
