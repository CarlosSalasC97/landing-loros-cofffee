"use client";

import { useActionState } from "react";
import { ConfirmSubmitButton } from "@/components/ui/ConfirmSubmitButton";
import { FormError } from "@/components/ui/FormError";
import { FormSuccess } from "@/components/ui/FormSuccess";
import type { SelectOption } from "@/components/ui/SelectField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextField } from "@/components/ui/TextField";
import type { AccountingFormState } from "@/controllers/accountingController";
import { deleteExpenseCategoryAction, editExpenseCategory } from "@/controllers/categoryController";
import { accountingLimits } from "@/data/accounting";

const initialState: AccountingFormState = {};

function CategoryItem({ value: code, label: name }: SelectOption) {
  const [editState, editAction, isSaving] = useActionState(editExpenseCategory, initialState);
  const [deleteState, deleteAction] = useActionState(deleteExpenseCategoryAction, initialState);

  return (
    <li className="border-b border-cream-dark last:border-b-0">
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center py-2 font-semibold">{name}</summary>
        {/* La key vuelve a montar el campo cuando cambia el nombre guardado. */}
        <form key={name} action={editAction} className="flex flex-col gap-4 pb-4 pt-2" noValidate>
          <input type="hidden" name="code" value={code} />
          <TextField
            label="Nombre"
            id={`name-${code}`}
            name="name"
            type="text"
            maxLength={accountingLimits.categoryNameMaxLength}
            defaultValue={editState.values?.name ?? name}
            required
            hasError={Boolean(editState.error)}
          />
          <FormError message={editState.error} />
          <FormSuccess message={editState.success} />
          <SubmitButton isPending={isSaving} pendingLabel="Guardando…">
            Guardar nombre
          </SubmitButton>
        </form>
        <form action={deleteAction} className="flex flex-col gap-3 pb-5">
          <input type="hidden" name="code" value={code} />
          <FormError message={deleteState.error} />
          <ConfirmSubmitButton
            pendingLabel="Borrando…"
            ariaLabel={`Borrar categoría ${name}`}
            title={`¿Borrar "${name}"?`}
            message="Esta acción no se puede deshacer."
            confirmLabel="Borrar"
            className="min-h-12 cursor-pointer rounded-full border-2 border-red/30 px-6 text-[15px] font-bold text-red transition-colors duration-200 hover:bg-red/10 disabled:pointer-events-none disabled:opacity-60"
          >
            Borrar categoría
          </ConfirmSubmitButton>
        </form>
      </details>
    </li>
  );
}

export function CategoryList({ categories }: { categories: SelectOption[] }) {
  if (categories.length === 0) return null;

  return (
    <ul className="rounded-card border-2 border-cream-dark bg-white px-5">
      {categories.map((category) => (
        <CategoryItem key={category.value} {...category} />
      ))}
    </ul>
  );
}
