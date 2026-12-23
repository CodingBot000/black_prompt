import type { ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose?: () => void;
  closeLabel?: string;
  children: ReactNode;
  wide?: boolean;
  tone?: "default" | "danger" | "warning" | "success";
}

export function Modal({
  title,
  onClose,
  closeLabel = "닫기",
  children,
  wide = false,
  tone = "default",
}: ModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`modal-card ${wide ? "is-wide" : ""} tone-${tone}`}>
        <header className="modal-header">
          <h2 className="modal-title">{title}</h2>
          {onClose ? (
            <button type="button" className="modal-close" onClick={onClose} aria-label={closeLabel}>
              ✕
            </button>
          ) : null}
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
