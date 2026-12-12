import { useEffect, useRef, useState, type FormEvent } from "react";
import { CATEGORIES, type Product, type ProductInput } from "../../types/product";
import {
  validateField,
  validateForm,
  type FormErrors,
  type FormValues,
  type ValidationContext,
} from "../../utils/validation";
import { Field } from "../ui/Field";

interface FormFieldConfig {
  name: keyof ProductInput;
  label: string;
  control: "text" | "number" | "select";
  placeholder?: string;
  step?: string;
  min?: string;
  options?: readonly string[];
  fullWidth?: boolean;
  defaultValue?: string;
}

/** Add a new field here (plus the type, data and validator) to show it in the form. */
export const FORM_FIELDS: readonly FormFieldConfig[] = [
  { name: "name", label: "Dish / Product name", control: "text", placeholder: "e.g. Classic Margherita", fullWidth: true },
  { name: "sku", label: "SKU", control: "text", placeholder: "e.g. PZ-001" },
  { name: "category", label: "Category", control: "select", options: CATEGORIES },
  { name: "price", label: "Price (LKR)", control: "number", placeholder: "0.00", step: "0.01", min: "0" },
  { name: "stock", label: "Stock", control: "number", placeholder: "0", step: "1", min: "0" },
  { name: "status", label: "Status", control: "select", options: ["Active", "Inactive"], defaultValue: "Active" },
];

function toFormValues(product: Product | null): FormValues {
  return Object.fromEntries(
    FORM_FIELDS.map((f) => [f.name, product ? String(product[f.name]) : (f.defaultValue ?? "")]),
  ) as FormValues;
}

function toProductInput(values: FormValues, existing: Product | null): ProductInput {
  const base = Object.fromEntries(
    FORM_FIELDS.map((f) => [
      f.name,
      f.control === "number" ? Number(values[f.name]) : values[f.name].trim(),
    ]),
  ) as unknown as ProductInput;
  if (existing?.description) base.description = existing.description;
  if (existing?.image) base.image = existing.image;
  if (existing?.sizes) base.sizes = existing.sizes;
  return base;
}

interface ProductFormProps {
  formId: string;
  product: Product | null;
  /** Products used for client-side SKU uniqueness checks. */
  existingProducts: readonly Product[];
  submitting: boolean;
  /** Resolves with server-side field errors (if any). */
  onSubmit: (input: ProductInput) => Promise<FormErrors | void>;
}

export function ProductForm({ formId, product, existingProducts, submitting, onSubmit }: ProductFormProps) {
  const [values, setValues] = useState<FormValues>(() => toFormValues(product));
  const [errors, setErrors] = useState<FormErrors>({});
  const formRef = useRef<HTMLFormElement>(null);

  const ctx: ValidationContext = { products: existingProducts, editingId: product?.id };

  const focusField = (name: keyof ProductInput) => {
    const el = formRef.current?.elements.namedItem(name);
    if (el instanceof HTMLElement) el.focus();
  };

  const firstInvalid = (errs: FormErrors) => FORM_FIELDS.find((f) => errs[f.name])?.name;

  useEffect(() => {
    focusField(FORM_FIELDS[0].name);
  }, []);

  const handleChange = (name: keyof ProductInput, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const message = validateField(name, value, ctx);
      setErrors((prev) => ({ ...prev, [name]: message }));
    }
  };

  const handleBlur = (name: keyof ProductInput) => {
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values[name], ctx) }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const found = validateForm(values, ctx);
    setErrors(found);
    const invalid = firstInvalid(found);
    if (invalid) {
      focusField(invalid);
      return;
    }
    const serverErrors = await onSubmit(toProductInput(values, product));
    if (serverErrors) {
      setErrors(serverErrors);
      const bad = firstInvalid(serverErrors);
      if (bad) focusField(bad);
    }
  };

  return (
    <form id={formId} ref={formRef} noValidate onSubmit={handleSubmit}>
      <div className="form-grid">
        {FORM_FIELDS.map((f) => (
          <Field key={f.name} label={f.label} required error={errors[f.name]} fullWidth={f.fullWidth}>
            {f.control === "select" ? (
              <select
                className="select"
                name={f.name}
                value={values[f.name]}
                onChange={(e) => handleChange(f.name, e.target.value)}
                onBlur={() => handleBlur(f.name)}
              >
                {f.name === "category" && <option value="">Select a category</option>}
                {f.options?.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="input"
                name={f.name}
                type={f.control}
                inputMode={f.control === "number" ? "decimal" : undefined}
                step={f.step}
                min={f.min}
                placeholder={f.placeholder}
                autoComplete="off"
                value={values[f.name]}
                onChange={(e) => handleChange(f.name, e.target.value)}
                onBlur={() => handleBlur(f.name)}
              />
            )}
          </Field>
        ))}
      </div>
    </form>
  );
}
