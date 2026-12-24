import type { InputHTMLAttributes } from "react";
import { fieldControlClasses, fieldLabelClasses } from "@/components/ui/fieldStyles";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hasError?: boolean;
}

export function TextField({ label, name, hasError = false, ...inputProps }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className={fieldLabelClasses}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={hasError}
        className={fieldControlClasses}
        {...inputProps}
      />
    </div>
  );
}
