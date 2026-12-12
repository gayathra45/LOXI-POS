import { CATEGORIES, type Product, type ProductInput } from "../types/product";

/** Raw form values: every field is edited as a string. */
export type FormValues = { [K in keyof ProductInput]-?: string };
export type FormErrors = Partial<Record<keyof ProductInput, string>>;

export interface ValidationContext {
  /** Products used for the SKU uniqueness check. */
  products: readonly Product[];
  /** Id of the product being edited (ignored in the uniqueness check). */
  editingId?: number;
}

type Validator = (value: string, ctx: ValidationContext) => string | undefined;

/** Fields without an entry here are treated as optional free-form values. */
const validators: { [K in keyof ProductInput]?: Validator } = {
  name: (v) => (v.trim() === "" ? "Name is required" : undefined),
  sku: (v, ctx) => {
    const sku = v.trim().toLowerCase();
    if (sku === "") return "SKU is required";
    const taken = ctx.products.some((p) => p.id !== ctx.editingId && p.sku.toLowerCase() === sku);
    return taken ? "This SKU is already in use" : undefined;
  },
  category: (v) => {
    if (v === "") return "Category is required";
    return (CATEGORIES as readonly string[]).includes(v) ? undefined : "Choose a valid category";
  },
  price: (v) => {
    if (v.trim() === "") return "Price is required";
    const n = Number(v);
    if (!Number.isFinite(n)) return "Enter a valid number";
    return n > 0 ? undefined : "Price must be greater than 0";
  },
  stock: (v) => {
    if (v.trim() === "") return "Stock is required";
    const n = Number(v);
    if (!Number.isFinite(n) || !Number.isInteger(n)) return "Stock must be a whole number";
    return n >= 0 ? undefined : "Stock cannot be negative";
  },
  status: (v) => (v === "Active" || v === "Inactive" ? undefined : "Status is required"),
};

export function validateField(
  name: keyof ProductInput,
  value: string,
  ctx: ValidationContext,
): string | undefined {
  return validators[name]?.(value, ctx);
}

export function validateForm(values: FormValues, ctx: ValidationContext): FormErrors {
  const errors: FormErrors = {};
  (Object.keys(validators) as (keyof ProductInput)[]).forEach((key) => {
    const message = validateField(key, values[key], ctx);
    if (message) errors[key] = message;
  });
  return errors;
}

