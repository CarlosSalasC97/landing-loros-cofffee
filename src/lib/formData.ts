export const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

export function readValues(formData: FormData, fields: string[]): Record<string, string> {
  return Object.fromEntries(fields.map((field) => [field, readField(formData, field)]));
}

export function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}
