import "server-only";
import { buildMonthlyReport } from "@/lib/ledger";
import { listEntriesUntilMonth } from "@/models/accountingModel";
import { listOperations } from "@/models/balanceModel";
import { listExpenseCategories } from "@/models/categoryModel";
import { listSupplyCosts } from "@/models/inventoryModel";
import { listLiabilities } from "@/models/liabilityModel";
import type { MonthlyReport } from "@/types/ledger";

export async function loadMonthlyReport(month: string): Promise<MonthlyReport> {
  const [entries, supplyCosts, operations, liabilities, categories] = await Promise.all([
    listEntriesUntilMonth(month),
    listSupplyCosts(),
    listOperations(),
    listLiabilities(),
    listExpenseCategories(),
  ]);
  return buildMonthlyReport(month, { entries, supplyCosts, operations, liabilities }, categories);
}
