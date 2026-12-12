import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CATEGORIES,
  type Product,
  type ProductInput,
  type ProductSize,
  type SizeOption,
} from "../../types/product";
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

/** Add a new core field here (plus the type, data and optional validator) to show it in the form. */
export const FORM_FIELDS: readonly FormFieldConfig[] = [
  { name: "name", label: "Dish / Product name", control: "text", placeholder: "e.g. Classic Margherita", fullWidth: true },
  { name: "sku", label: "SKU", control: "text", placeholder: "e.g. PZ-001" },
  { name: "category", label: "Category", control: "select", options: CATEGORIES },
  { name: "price", label: "Price (LKR)", control: "number", placeholder: "0.00", step: "0.01", min: "0" },
  { name: "stock", label: "Stock", control: "number", placeholder: "0", step: "1", min: "0" },
  { name: "status", label: "Status", control: "select", options: ["Active", "Inactive"], defaultValue: "Active" },
];

const SIZED_CATEGORIES = new Set<string>(["Pizza", "Hot Drinks", "Cold Drinks", "Sides"]);
const ALL_SIZES: readonly ProductSize[] = ["Small", "Medium", "Large"];

interface SizeDraft {
  enabled: boolean;
  price: string;
}

type SizeDraftMap = Record<ProductSize, SizeDraft>;

function buildInitialSizes(product: Product | null): SizeDraftMap {
  const existing = new Map(product?.sizes?.map((s) => [s.size, String(s.price)]) ?? []);
  const hasExisting = existing.size > 0;
  return {
    Small: { enabled: hasExisting ? existing.has("Small") : true, price: existing.get("Small") ?? "" },
    Medium: { enabled: hasExisting ? existing.has("Medium") : true, price: existing.get("Medium") ?? "" },
    Large: { enabled: hasExisting ? existing.has("Large") : true, price: existing.get("Large") ?? "" },
  };
}

function toFormValues(product: Product | null): FormValues {
  return Object.fromEntries(
    FORM_FIELDS.map((f) => [f.name, product ? String(product[f.name] ?? "") : (f.defaultValue ?? "")]),
  ) as FormValues;
}

interface CustomFormSelectProps {
  id?: string;
  name: string;
  value: string;
  placeholder: string;
  options: readonly string[];
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

function CustomFormSelect({
  id,
  name,
  value,
  placeholder,
  options,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  onChange,
  onBlur,
}: CustomFormSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        onBlur();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onBlur]);

  return (
    <div className="custom-select" ref={rootRef}>
      <button
        type="button"
        id={id}
        name={name}
        className={`custom-select-trigger${open ? " is-open" : ""}${ariaInvalid ? " is-invalid" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`custom-select-value${value ? "" : " is-placeholder"}`}>
          {value || placeholder}
        </span>
        <svg
          className={`custom-select-chevron${open ? " is-open" : ""}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="custom-select-menu" role="listbox" aria-label={placeholder}>
          {options.map((opt) => {
            const selected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={selected}
                className={`custom-select-option${selected ? " is-selected" : ""}`}
                onClick={() => {
                  setOpen(false);
                  onChange(opt);
                }}
              >
                <span>{opt}</span>
                {selected && (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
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
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [hasSizes, setHasSizes] = useState(() => Boolean(product?.sizes && product.sizes.length > 0));
  const [sizeDrafts, setSizeDrafts] = useState<SizeDraftMap>(() => buildInitialSizes(product));
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (name === "category" && !product) {
      setHasSizes(SIZED_CATEGORIES.has(value));
      setSizeError(null);
    }
    if (name === "price" && hasSizes && !sizeDrafts.Medium.price) {
      setSizeDrafts((prev) => ({ ...prev, Medium: { ...prev.Medium, price: value } }));
    }
  };

  const handleBlur = (name: keyof ProductInput) => {
    setErrors((prev) => ({ ...prev, [name]: validateField(name, values[name], ctx) }));
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleSize = (size: ProductSize) => {
    setSizeDrafts((prev) => ({
      ...prev,
      [size]: { ...prev[size], enabled: !prev[size].enabled },
    }));
    setSizeError(null);
  };

  const updateSizePrice = (size: ProductSize, price: string) => {
    setSizeDrafts((prev) => ({
      ...prev,
      [size]: { ...prev[size], price },
    }));
    setSizeError(null);
    if (size === "Medium" && price.trim() !== "") {
      setValues((prev) => ({ ...prev, price }));
      if (errors.price) {
        setErrors((prev) => ({ ...prev, price: validateField("price", price, ctx) }));
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    let builtSizes: SizeOption[] | undefined;
    const effectiveValues = { ...values };

    if (hasSizes) {
      const enabledSizes = ALL_SIZES.filter((s) => sizeDrafts[s].enabled);
      if (enabledSizes.length === 0) {
        setSizeError("Select at least one size (Small, Medium, or Large)");
        return;
      }
      const parsed: SizeOption[] = [];
      for (const s of enabledSizes) {
        const raw = sizeDrafts[s].price.trim();
        const num = Number(raw);
        if (raw === "" || !Number.isFinite(num) || num <= 0) {
          setSizeError(`Enter a valid price (> 0) for ${s}`);
          return;
        }
        parsed.push({ size: s, price: num });
      }
      builtSizes = parsed;
      const baseOpt = parsed.find((p) => p.size === "Medium") ?? parsed[0];
      effectiveValues.price = String(baseOpt.price);
    }

    setSizeError(null);
    const found = validateForm(effectiveValues, ctx);
    setErrors(found);
    const invalid = firstInvalid(found);
    if (invalid) {
      focusField(invalid);
      return;
    }

    const base: ProductInput = {
      name: effectiveValues.name.trim(),
      sku: effectiveValues.sku.trim(),
      category: effectiveValues.category,
      price: Number(effectiveValues.price),
      stock: Number(effectiveValues.stock),
      status: effectiveValues.status === "Inactive" ? "Inactive" : "Active",
    };

    const trimmedDesc = description.trim();
    const trimmedImg = image.trim();
    if (trimmedDesc) base.description = trimmedDesc;
    if (trimmedImg) base.image = trimmedImg;
    if (builtSizes) base.sizes = builtSizes;

    const serverErrors = await onSubmit(base);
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
              <CustomFormSelect
                name={f.name}
                value={values[f.name]}
                placeholder={f.name === "category" ? "Select a category" : "Select status"}
                options={f.options ?? []}
                onChange={(val) => handleChange(f.name, val)}
                onBlur={() => handleBlur(f.name)}
              />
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

        {/* Description */}
        <div className="field field--full">
          <label className="field-label" htmlFor={`${formId}-desc`}>
            Short description
          </label>
          <input
            id={`${formId}-desc`}
            name="description"
            className="input"
            type="text"
            placeholder="e.g. Fresh mozzarella, ripe tomatoes, and basil..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Photo Upload / URL */}
        <div className="field field--full">
          <span className="field-label">Product photo</span>
          <div className="photo-picker">
            {image ? (
              <div className="photo-preview">
                <img src={image} alt="Product preview" />
                <button
                  type="button"
                  className="photo-remove"
                  aria-label="Remove photo"
                  onClick={() => setImage("")}
                >
                  ×
                </button>
              </div>
            ) : (
              <span className="photo-placeholder" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="8.5" cy="10" r="1.5" />
                  <path d="M21 15l-5-5L5 19" />
                </svg>
              </span>
            )}
            <div className="photo-controls">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handlePhotoUpload}
              />
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload photo
              </button>
              <input
                id={`${formId}-image-url`}
                name="imageUrl"
                className="input photo-url-input"
                type="url"
                aria-label="Or paste image URL"
                placeholder="Or paste image URL..."
                value={image.startsWith("data:") ? "" : image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Sizes Section */}
        <div className="field field--full">
          <label className="size-toggle-row">
            <input
              type="checkbox"
              checked={hasSizes}
              onChange={(e) => {
                setHasSizes(e.target.checked);
                setSizeError(null);
              }}
            />
            <span className="field-label">Has size options (Small / Medium / Large)</span>
          </label>

          {hasSizes && (
            <div className="size-editor">
              {ALL_SIZES.map((s) => {
                const draft = sizeDrafts[s];
                return (
                  <div className={`size-editor-row${draft.enabled ? " is-enabled" : ""}`} key={s}>
                    <button
                      type="button"
                      className={`size-chip${draft.enabled ? " is-active" : ""}`}
                      aria-pressed={draft.enabled}
                      onClick={() => toggleSize(s)}
                    >
                      {s}
                    </button>
                    <input
                      className="input size-price-input num"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      aria-label={`${s} price in LKR`}
                      placeholder={`${s} price (LKR)`}
                      disabled={!draft.enabled}
                      value={draft.price}
                      onChange={(e) => updateSizePrice(s, e.target.value)}
                    />
                  </div>
                );
              })}
              {sizeError && <p className="field-error">{sizeError}</p>}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
