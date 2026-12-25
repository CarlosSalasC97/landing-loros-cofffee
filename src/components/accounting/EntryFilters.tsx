import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { entryTypeLabels, expenseCategories, expensePaymentMethods } from "@/data/accounting";
import type { EntryFilterValues } from "@/lib/accounting";

const allOption = (label: string): SelectOption => ({ value: "todos", label });

const typeOptions = [
  allOption("Todos"),
  ...Object.entries(entryTypeLabels).map(([value, label]) => ({ value, label })),
];
const categoryOptions = [allOption("Todas"), ...expenseCategories];
const methodOptions = [allOption("Todos"), ...expensePaymentMethods];

export function EntryFilters({ month, filters }: { month: string; filters: EntryFilterValues }) {
  return (
    <form method="get" className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input type="hidden" name="mes" value={month} />
      <SelectField label="Tipo" name="tipo" options={typeOptions} placeholder="Tipo" defaultValue={filters.type ?? "todos"} />
      <SelectField
        label="Categoría"
        name="categoria"
        options={categoryOptions}
        placeholder="Categoría"
        defaultValue={filters.category ?? "todos"}
      />
      <SelectField
        label="Método"
        name="metodo"
        options={methodOptions}
        placeholder="Método"
        defaultValue={filters.paymentMethod ?? "todos"}
      />
      <SubmitButton variant="dark">Filtrar</SubmitButton>
    </form>
  );
}
