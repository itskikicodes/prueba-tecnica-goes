/** Minúsculas y sin tildes, para buscar sin importar acentos ni mayúsculas. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}
