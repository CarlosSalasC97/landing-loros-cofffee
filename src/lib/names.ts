import { normalizeText } from "./search";

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0];
}

/** Basta una palabra en común: quien se registró como "Ana Pérez" puede escribir solo "ana". */
export function namesMatch(name: string, otherName: string): boolean {
  const otherWords = normalizeText(otherName).split(/\s+/);
  return normalizeText(name)
    .split(/\s+/)
    .some((word) => word !== "" && otherWords.includes(word));
}
