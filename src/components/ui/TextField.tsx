import type { InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  hasError?: boolean;
}

export function TextField({ label, name, hasError = false, ...inputProps }: TextFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-[13px] font-bold uppercase tracking-[1px] text-brown">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={hasError}
        className="w-full rounded-photo border-2 border-cream-dark bg-white px-4 py-3 text-[15px] text-black transition-colors duration-200 placeholder:text-muted/60 focus:border-orange focus:outline-none"
        {...inputProps}
      />
    </div>
  );
}
