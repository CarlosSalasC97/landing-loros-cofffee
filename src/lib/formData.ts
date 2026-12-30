export const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

// Caracteres de control salvo tabulación y saltos de línea: PostgreSQL rechaza el nulo y los demás solo sirven para ocultar texto.
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function readValues(formData: FormData, fields: string[]): Record<string, string> {
  return Object.fromEntries(fields.map((field) => [field, readField(formData, field)]));
}

export function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.replace(CONTROL_CHARACTERS, "").trim() : "";
}
