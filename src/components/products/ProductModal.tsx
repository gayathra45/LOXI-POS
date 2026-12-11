import { useId, useState } from "react";
import { DuplicateSkuError } from "../../services/productService";
import type { Product, ProductInput } from "../../types/product";
import type { FormErrors } from "../../utils/validation";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import { ProductForm } from "./ProductForm";

interface ProductModalProps {
  /** Product being edited, or null to create a new one. */
  product: Product | null;
  existingProducts: readonly Product[];
  /** Should throw on failure. */
  onSave: (input: ProductInput) => Promise<void>;
  onFailure: (message: string) => void;
  onClose: () => void;
}

export function ProductModal({ product, existingProducts, onSave, onFailure, onClose }: ProductModalProps) {
  const formId = useId();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (input: ProductInput): Promise<FormErrors | void> => {
    setSubmitting(true);
    try {
      await onSave(input);
    } catch (e) {
      setSubmitting(false);
      if (e instanceof DuplicateSkuError) return { sku: "This SKU is already in use" };
      onFailure(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  return (
    <Modal
      title={product ? "Edit product" : "Add product"}
      onClose={onClose}
      dismissible={!submitting}
      footer={
        <>
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form={formId} loading={submitting}>
            {product ? "Save changes" : "Add product"}
          </Button>
        </>
      }
    >
      <ProductForm
        formId={formId}
        product={product}
        existingProducts={existingProducts}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </Modal>
  );
}

