import type { NextRequest } from "next/server";
import { buildEntriesCsv } from "@/lib/accounting";
import { requireAdmin } from "@/lib/adminAccess";
import { resolveMonth } from "@/lib/dates";
import { listEntriesByMonth } from "@/models/accountingModel";

// Sin esta marca, Excel muestra mal las tildes de un CSV en UTF-8.
const UTF8_BOM = "\uFEFF";

export async function GET(request: NextRequest): Promise<Response> {
  await requireAdmin();
  const month = resolveMonth(request.nextUrl.searchParams.get("mes"));
  const entries = await listEntriesByMonth(month);

  return new Response(UTF8_BOM + buildEntriesCsv(entries), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="contabilidad-${month}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
