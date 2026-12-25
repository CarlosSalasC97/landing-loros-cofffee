import type { NextRequest } from "next/server";
import writeXlsxFile from "write-excel-file/node";
import { requireAdmin } from "@/lib/adminAccess";
import { resolveMonth } from "@/lib/dates";
import { buildReportSheets } from "@/lib/reportWorkbook";
import { loadMonthlyReport } from "@/models/reportModel";

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export async function GET(request: NextRequest): Promise<Response> {
  await requireAdmin();
  const month = resolveMonth(request.nextUrl.searchParams.get("mes"));
  const sheets = buildReportSheets(month, await loadMonthlyReport(month));
  const workbook = await writeXlsxFile(sheets).toBuffer();

  return new Response(new Uint8Array(workbook), {
    headers: {
      "Content-Type": XLSX_TYPE,
      "Content-Disposition": `attachment; filename="reportes-${month}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
