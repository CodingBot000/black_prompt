import type { ToastItem } from "../../engine/types";

interface ToastStackProps {
  toasts: ToastItem[];
}

export function ToastStack({ toasts }: ToastStackProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((item) => (
        <div key={item.id} className={`toast-item tone-${item.tone}`}>
          {item.text}
        </div>
      ))}
    </div>
  );
}
