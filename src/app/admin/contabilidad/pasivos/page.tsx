import type { Metadata } from "next";
import Link from "next/link";
import { BackToAccountingLink } from "@/components/accounting/BackToAccountingLink";
import { LiabilityForm } from "@/components/accounting/LiabilityForm";
import { LiabilityList } from "@/components/accounting/LiabilityList";
import { LiabilityPaymentForm } from "@/components/accounting/LiabilityPaymentForm";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { withoutSupplies } from "@/data/liabilities";
import { OPERATIONS_PATH } from "@/data/ledger";
import { siteConfig } from "@/data/site";
import { requireAdmin } from "@/lib/adminAccess";
import { getToday } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { sumMoney } from "@/lib/ledger";
import { getPendingAmount, listOpenLiabilities } from "@/lib/liabilities";
import { listOpenDebts } from "@/models/balanceModel";
import { listExpenseCategories } from "@/models/categoryModel";
import { listLiabilities } from "@/models/liabilityModel";
import { listClosedMonths } from "@/models/monthClosureModel";

export const metadata: Metadata = {
  title: `Pasivos | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function LiabilitiesPage() {
  await requireAdmin();
  const today = getToday();
  const [liabilities, debts, categories, closedMonths] = await Promise.all([
    listLiabilities(),
    listOpenDebts(),
    listExpenseCategories(),
    listClosedMonths(),
  ]);
  const openLiabilities = listOpenLiabilities(liabilities);
  const pendingTotal = sumMoney(openLiabilities.map(getPendingAmount));
  const creditTotal = sumMoney(debts.map(({ pending }) => pending));

  return (
    <AdminPageShell title="Pasivos" description="Préstamos, impuestos y otras deudas del negocio.">
      <div>
        <p className="font-semibold">Pendiente de pasivos registrados aquí</p>
        <p className="font-heading text-[28px] leading-tight">{formatAmount(pendingTotal)}</p>
        {creditTotal > 0 && (
          <p className="text-muted">
            Aparte, debes {formatAmount(creditTotal)} de gastos a crédito; se abonan en{" "}
            <Link href={OPERATIONS_PATH} className="font-semibold text-brown underline underline-offset-4">
              Capital, traslados y abonos
            </Link>
            .
          </p>
        )}
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-[28px]">Registrar pasivo</h2>
        <LiabilityForm today={today} categories={withoutSupplies(categories)} />
      </section>

      {openLiabilities.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-[28px]">Abonar</h2>
          <LiabilityPaymentForm today={today} liabilities={openLiabilities} />
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-[28px]">Registrados</h2>
        <LiabilityList liabilities={liabilities} closedMonths={closedMonths} />
      </section>
      <BackToAccountingLink />
    </AdminPageShell>
  );
}
