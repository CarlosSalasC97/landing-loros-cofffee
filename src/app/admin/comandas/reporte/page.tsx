import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { CloseDayForm } from "@/components/comandas/CloseDayForm";
import { ComandaList } from "@/components/comandas/ComandaList";
import { TextField } from "@/components/ui/TextField";
import { COMANDA_REPORT_PATH, COMANDAS_PATH } from "@/data/comandas";
import { siteConfig } from "@/data/site";
import { isAdmin, requireStaff } from "@/lib/adminAccess";
import { summarizeDay } from "@/lib/comandas";
import { resolveDate } from "@/lib/dates";
import { formatAmount } from "@/lib/format";
import { hasActiveSales } from "@/models/accountingModel";
import { listComandasByDate, listPendingCredits } from "@/models/comandaModel";

export const metadata: Metadata = {
  title: `Reporte de venta | ${siteConfig.name}`,
  robots: { index: false },
};

interface ReportPageProps {
  searchParams: Promise<{ fecha?: string | string[] }>;
}

export default async function ComandaReportPage({ searchParams }: ReportPageProps) {
  const session = await requireStaff();
  const { fecha } = await searchParams;
  const date = resolveDate(typeof fecha === "string" ? fecha : undefined);
  const [comandas, pendingCredits, isClosed] = await Promise.all([
    listComandasByDate(date),
    listPendingCredits(),
    hasActiveSales(date),
  ]);
  const { collected, collectedTotal, creditTotal } = summarizeDay(date, comandas);
  const totals = [...collected, { label: "Total cobrado", amount: collectedTotal }, { label: "Fiado", amount: creditTotal }];

  return (
    <AdminPageShell title="Reporte de venta" description="Lo vendido y cobrado en un día.">
      <form action={COMANDA_REPORT_PATH} className="flex items-end gap-3">
        <TextField key={date} label="Fecha" name="fecha" type="date" defaultValue={date} />
        <button type="submit" className="min-h-12 cursor-pointer rounded-full border-2 border-brown px-5 font-bold text-brown">
          Ver
        </button>
      </form>
      <dl className="flex flex-col gap-2 rounded-card border-2 border-cream-dark bg-white p-5">
        {totals.map(({ label, amount }) => (
          <div key={label} className="flex justify-between gap-4">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">{formatAmount(amount)}</dd>
          </div>
        ))}
      </dl>
      {isAdmin(session) && <CloseDayForm key={date} date={date} isClosed={isClosed} />}
      <a href={`${COMANDA_REPORT_PATH}/exportar?fecha=${date}`} className="font-bold text-brown underline">
        Exportar a Excel
      </a>
      <ComandaList
        title="Comandas del día"
        comandas={comandas.filter((comanda) => comanda.date === date)}
        emptyMessage="No hay comandas este día."
      />
      <ComandaList title="Créditos pendientes" comandas={pendingCredits} emptyMessage="Nadie debe nada." />
      <Link href={COMANDAS_PATH} className="font-bold text-brown underline">
        Volver a registrar comandas
      </Link>
    </AdminPageShell>
  );
}
