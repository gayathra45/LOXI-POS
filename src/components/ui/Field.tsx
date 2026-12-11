import { cloneElement, useId, type ReactElement } from "react";

interface FieldProps {
  label: string;
  required?: boolean;
  error?: string;
  fullWidth?: boolean;
  /** A single input/select element; id and aria attributes are injected. */
  children: ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
}

export function Field({ label, required = false, error, fullWidth = false, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`field${fullWidth ? " field--full" : ""}`}>
      <label className="field-label" htmlFor={id}>
        {label}
        {required && (
          <span className="required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

