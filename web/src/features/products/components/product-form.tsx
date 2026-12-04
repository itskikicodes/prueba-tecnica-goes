"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { FormSection } from "@/components/shared/form-section";
import { ReadOnlyBadge } from "@/components/shared/read-only-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCategories,
  useSubCategories,
} from "@/features/categories/hooks/use-categories";
import {
  forgetProduct,
  invalidateProductLists,
  useCreateProduct,
  useUpdateProduct,
} from "@/features/products/hooks/use-product-mutations";
import { useUpcAvailability } from "@/features/products/hooks/use-upc-availability";
import { apiFieldErrors } from "@/features/products/lib/api-field-errors";
import { auditEntries } from "@/features/products/lib/audit-entries";
import { notifyError } from "@/lib/notify-error";
import {
  productInputSchema,
  UPC_CODE_LENGTH,
  type Product,
  type ProductInput,
} from "@/schemas/product.schema";
import { ApiError } from "@/services/api-client";

const UPC_TAKEN = "El código UPC ya existe.";

interface ProductFormProps {
  /** Producto a editar; sin él, el formulario crea uno nuevo. */
  product?: Product;
}

function toFormValues(product?: Product): ProductInput {
  return {
    upcDescription: product?.upcDescription ?? "",
    upcCode: product?.upcCode ?? "",
    categoryCode: product?.categoryCode ?? "",
    subCategoryCode: product?.subCategoryCode ?? "",
  };
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEdit = product !== undefined;
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct(product?.id ?? 0);
  const saving = createProduct.isPending || updateProduct.isPending;
  const cancelHref = isEdit ? `/products/${product.id}` : "/products";

  const form = useForm<ProductInput>({
    resolver: zodResolver(productInputSchema),
    defaultValues: toFormValues(product),
  });
  const categoryCode = useWatch({
    control: form.control,
    name: "categoryCode",
  });
  const { data: categories } = useCategories();
  const { data: subcategories } = useSubCategories(categoryCode || null);
  const upcCode = useWatch({ control: form.control, name: "upcCode" });
  const upcCheck = useUpcAvailability(upcCode, product?.id);

  const { root: rootError, ...fieldErrors } = form.formState.errors;
  const errorCount = Object.keys(fieldErrors).length;

  function handleSaveError(error: Error) {
    if (ApiError.hasStatus(error, 400)) {
      const { fields, other } = apiFieldErrors(error.messages);
      for (const [name, message] of Object.entries(fields)) {
        form.setError(
          name as keyof ProductInput,
          { message },
          { shouldFocus: true },
        );
      }
      if (other.length > 0) {
        form.setError("root.server", { message: other.join(" ") });
      }
      return;
    }
    if (ApiError.hasStatus(error, 409)) {
      // Otro usuario lo registró después de la consulta: se vuelve a
      // consultar para mostrar el enlace al producto existente.
      form.setError("upcCode", { message: UPC_TAKEN }, { shouldFocus: true });
      void upcCheck.recheck();
      return;
    }
    if (isEdit && ApiError.isNotFound(error)) {
      // Otro usuario lo eliminó mientras se editaba.
      toast.warning("El producto ya no existe", {
        description: "Otro usuario lo eliminó; no se guardaron los cambios.",
      });
      forgetProduct(queryClient, product.id);
      invalidateProductLists(queryClient);
      router.push("/products");
      return;
    }
    // 403, API caída o error inesperado (con su errorId).
    notifyError(error);
  }

  function onSubmit(input: ProductInput) {
    if (upcCheck.duplicate) {
      form.setError("upcCode", { message: UPC_TAKEN }, { shouldFocus: true });
      return;
    }
    const onSuccess = () => {
      toast.success(isEdit ? "Cambios guardados" : "Producto creado", {
        description: input.upcDescription.trim() || `UPC ${input.upcCode}`,
      });
      router.push("/products");
    };
    if (isEdit) {
      updateProduct.mutate(input, { onSuccess, onError: handleSaveError });
    } else {
      createProduct.mutate(input, { onSuccess, onError: handleSaveError });
    }
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      {(errorCount > 0 || rootError) && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>No se pudo guardar</AlertTitle>
          <AlertDescription>
            {rootError?.server?.message && <p>{rootError.server.message}</p>}
            {errorCount > 0 && (
              <p>
                {errorCount === 1
                  ? "Revisa 1 campo marcado en rojo."
                  : `Revisa los ${errorCount} campos marcados en rojo.`}
              </p>
            )}
          </AlertDescription>
        </Alert>
      )}

      <Card className="gap-0 rounded-[14px] py-0 shadow-xs ring-border">
        <CardContent className="flex flex-col gap-6 p-6">
          <FormSection title="Identificación">
            <FieldGroup className="grid gap-4 md:grid-cols-[minmax(0,1fr)_240px]">
              <Controller
                control={form.control}
                name="upcDescription"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="upcDescription">
                      Descripción
                    </FieldLabel>
                    <Input
                      {...field}
                      id="upcDescription"
                      placeholder="Ej. Agua purificada 600 ml"
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="upcCode"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={
                      fieldState.invalid || Boolean(upcCheck.duplicate)
                    }
                  >
                    <FieldLabel htmlFor="upcCode">Código UPC *</FieldLabel>
                    <div className="relative">
                      <Input
                        {...field}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value
                              .replace(/\D/g, "")
                              .slice(0, UPC_CODE_LENGTH),
                          )
                        }
                        id="upcCode"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="000000000000"
                        aria-invalid={
                          fieldState.invalid || Boolean(upcCheck.duplicate)
                        }
                        aria-describedby="upcCode-help"
                        className="pr-14 font-mono"
                      />
                      <span
                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted-foreground tabular-nums"
                        aria-hidden="true"
                      >
                        {field.value.length}/{UPC_CODE_LENGTH}
                      </span>
                    </div>
                    {upcCheck.duplicate ? (
                      <FieldError id="upcCode-help">
                        {UPC_TAKEN}{" "}
                        <Link
                          href={`/products/${upcCheck.duplicate.id}`}
                          className="font-medium underline underline-offset-4"
                        >
                          Ver producto existente
                        </Link>
                      </FieldError>
                    ) : fieldState.error ? (
                      <FieldError
                        id="upcCode-help"
                        errors={[fieldState.error]}
                      />
                    ) : (
                      <FieldDescription id="upcCode-help">
                        {upcCheck.checking
                          ? "Comprobando que el código no esté registrado…"
                          : `Solo números, exactamente ${UPC_CODE_LENGTH} dígitos. Debe ser único en el catálogo.`}
                      </FieldDescription>
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </FormSection>

          <Separator />

          <FormSection title="Clasificación">
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="categoryCode"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="categoryCode">Categoría *</FieldLabel>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        form.setValue("subCategoryCode", "");
                      }}
                    >
                      <SelectTrigger
                        id="categoryCode"
                        ref={field.ref}
                        onBlur={field.onBlur}
                        aria-invalid={fieldState.invalid}
                        className="w-full"
                      >
                        <SelectValue placeholder="Selecciona una categoría" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {categories?.map((c) => (
                          <SelectItem key={c.code} value={c.code}>
                            {c.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="subCategoryCode"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    data-disabled={!categoryCode}
                  >
                    <FieldLabel htmlFor="subCategoryCode">
                      Subcategoría *
                    </FieldLabel>
                    <Select
                      // La key reinicia el Select al cambiar la categoría, para que
                      // vuelva a mostrar el placeholder.
                      key={categoryCode}
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={!categoryCode}
                    >
                      <SelectTrigger
                        id="subCategoryCode"
                        ref={field.ref}
                        onBlur={field.onBlur}
                        aria-invalid={fieldState.invalid}
                        className="w-full"
                      >
                        <SelectValue
                          placeholder={
                            categoryCode
                              ? "Selecciona una subcategoría"
                              : "Primero elige una categoría"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {subcategories?.map((s) => (
                          <SelectItem key={s.code} value={s.code}>
                            {s.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>
          </FormSection>

          <Separator />

          <FormSection title="Auditoría" badge={<ReadOnlyBadge />}>
            {isEdit ? (
              <dl className="grid gap-4 sm:grid-cols-2">
                {auditEntries(product).map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-1">
                    <dt className="text-[13px] text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="text-sm font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">
                La fecha de alta, la última modificación y los usuarios se
                asignan al guardar.
              </p>
            )}
          </FormSection>
        </CardContent>

        <CardFooter className="flex flex-wrap justify-end gap-2 border-t bg-muted/40 px-6 py-4">
          <Button asChild variant="outline">
            <Link href={cancelHref}>Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2Icon className="animate-spin" />}
            {saving
              ? "Guardando…"
              : isEdit
                ? "Guardar cambios"
                : "Guardar producto"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
