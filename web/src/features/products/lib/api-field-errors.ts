import type { ProductInput } from "@/schemas/product.schema";

type Field = keyof ProductInput;

/** Nombre del campo en los mensajes de validación de la API → etiqueta. */
const FIELD_LABELS: Record<Field, string> = {
  upcCode: "Código UPC",
  upcDescription: "Descripción",
  categoryCode: "Categoría",
  subCategoryCode: "Subcategoría",
};

/** Mensajes de clasificación de la API, que no empiezan con el campo. */
const SENTENCE_FIELDS: ReadonlyArray<[prefix: string, field: Field]> = [
  ["La subcategoría ", "subCategoryCode"],
  ["La categoría ", "categoryCode"],
];

export interface ApiFieldErrors {
  fields: Partial<Record<Field, string>>;
  /** Mensajes que no corresponden a un campo del formulario. */
  other: string[];
}

function sentence(message: string): string {
  return /[.!?]$/.test(message) ? message : `${message}.`;
}

/**
 * Reparte los mensajes de un 400 de la API entre los campos del formulario.
 * "upcCode debe tener…" → upcCode: "Código UPC debe tener…";
 * "La subcategoría X no pertenece…" → subCategoryCode.
 */
export function apiFieldErrors(messages: readonly string[]): ApiFieldErrors {
  const result: ApiFieldErrors = { fields: {}, other: [] };
  for (const message of messages) {
    const byName = (Object.keys(FIELD_LABELS) as Field[]).find((f) =>
      message.startsWith(`${f} `),
    );
    const bySentence = SENTENCE_FIELDS.find(([prefix]) =>
      message.startsWith(prefix),
    );
    const field = byName ?? bySentence?.[1];
    if (!field) {
      result.other.push(sentence(message));
      continue;
    }
    const text = byName
      ? `${FIELD_LABELS[byName]}${message.slice(byName.length)}`
      : message;
    // Si un campo trae varios motivos, se muestra el primero.
    result.fields[field] ??= sentence(text);
  }
  return result;
}
