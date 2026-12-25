import Link from "next/link";
import { ACCOUNTING_PATH } from "@/data/accounting";

export function BackToAccountingLink() {
  return (
    <Link href={ACCOUNTING_PATH} className="font-semibold text-brown underline underline-offset-4">
      Volver a contabilidad
    </Link>
  );
}
