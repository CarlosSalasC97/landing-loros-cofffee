import type { SelectHTMLAttributes } from "react";
import { fieldControlClasses, fieldLabelClasses } from "@/components/ui/fieldStyles";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: SelectOption[];
  placeholder: string;
  hasError?: boolean;
}

export function SelectField({ label, name, options, placeholder, id = name, hasError = false, ...selectProps }: SelectFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className={fieldLabelClasses}>
        {label}
      </label>
      <select id={id} name={name} aria-invalid={hasError} className={fieldControlClasses} {...selectProps}>
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
