import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { closeMonth, reopenMonth } from "@/controllers/monthClosureController";
import { formatMonth } from "@/lib/dates";

const buttonClasses =
  "min-h-12 cursor-pointer rounded-full border-2 border-brown px-6 text-[15px] font-bold text-brown transition-colors duration-200 hover:bg-cream-dark disabled:pointer-events-none disabled:opacity-60";

export function MonthClosure({ month, isClosed }: { month: string; isClosed: boolean }) {
  const monthName = formatMonth(month);
  const label = isClosed ? "Abrir mes" : "Cerrar mes";

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-card border-2 border-cream-dark bg-white px-5 py-3">
      <p>
        {isClosed
          ? "Mes cerrado: no se puede registrar ni anular nada en él."
          : "Cuando termines de contabilizar el mes, ciérralo para que no cambie."}
      </p>
      <form action={isClosed ? reopenMonth : closeMonth}>
        <input type="hidden" name="month" value={month} />
        <ConfirmSubmitButton
          title={`¿${label}? (${monthName})`}
          message={
            isClosed
              ? "Se podrán volver a registrar y anular movimientos de ese mes."
              : "No se podrá registrar ni anular nada de ese mes hasta que lo abras."
          }
          confirmLabel={label}
          className={buttonClasses}
        >
          {label}
        </ConfirmSubmitButton>
      </form>
    </div>
  );
}
