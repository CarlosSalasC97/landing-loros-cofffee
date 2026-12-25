import type { InputHTMLAttributes } from "react";
import { fieldControlClasses, fieldLabelClasses } from "@/components/ui/fieldStyles";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hasError?: boolean;
}

export function TextField({ label, name, id = name, hasError = false, ...inputProps }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClasses}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={hasError}
        className={fieldControlClasses}
        {...inputProps}
      />
    </div>
  );
}
