export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function matchesSearch(text: string, search: string): boolean {
  return normalizeText(text).includes(normalizeText(search));
}
