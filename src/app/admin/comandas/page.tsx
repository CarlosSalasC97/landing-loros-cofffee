import type { Metadata } from "next";
import Link from "next/link";
import { ComandaBuilder } from "@/components/comandas/ComandaBuilder";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { COMANDA_REPORT_PATH } from "@/data/comandas";
import { siteConfig } from "@/data/site";
import { requireStaff } from "@/lib/adminAccess";

export const metadata: Metadata = {
  title: `Comandas | ${siteConfig.name}`,
  robots: { index: false },
};

export default async function ComandasPage() {
  await requireStaff();

  return (
    <AdminPageShell title="Comandas" description="Registra cada pedido del mostrador.">
      <Link href={COMANDA_REPORT_PATH} className="font-bold text-brown underline">
        Ver reporte de venta y créditos
      </Link>
      <ComandaBuilder />
    </AdminPageShell>
  );
}
