import type { ToastMessage } from "../../hooks/useToast";
import { Button } from "./Button";

interface ToastProps {
  toasts: readonly ToastMessage[];
  onDismiss: (id: number) => void;
}

export function Toast({ toasts, onDismiss }: ToastProps) {
  return (
    <div className="toast-region" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast${t.kind === "error" ? " toast--error" : ""}`} role={t.kind === "error" ? "alert" : "status"}>
          <span className="toast-message">{t.message}</span>
          <Button variant="ghost" icon small aria-label="Dismiss notification" onClick={() => onDismiss(t.id)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Button>
        </div>
      ))}
    </div>
  );
}

