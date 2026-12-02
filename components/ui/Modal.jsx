// components/ui/Modal.jsx
// Accessible dialog: Escape + backdrop close, scroll lock, focus moved into
// the dialog on open and restored on close, contained overscroll.
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
};

export default function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
  hideClose = false,
  padded = true,
  labelledBy,
  className = '',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    requestAnimationFrame(() => dialogRef.current?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      if (previous && typeof previous.focus === 'function') previous.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4" data-lenis-prevent="true">
      <div className="modal-backdrop absolute inset-0 bg-ink/55" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || (title ? titleId : undefined)}
        tabIndex={-1}
        className={`modal-panel relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-pop outline-none sm:rounded-2xl ${SIZES[size] || SIZES.md} ${className}`}
      >
        {title || !hideClose ? (
          <div className={`flex shrink-0 items-start justify-between gap-4 ${title ? 'border-b border-ink/10 px-5 py-4 sm:px-6' : 'absolute right-3 top-3 z-10'}`}>
            {title ? (
              <div className="min-w-0">
                <h2 id={titleId} className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                  {title}
                </h2>
                {description ? <p className="mt-0.5 text-sm text-ink/60">{description}</p> : null}
              </div>
            ) : null}
            {!hideClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80 text-ink transition-colors hover:bg-mist ${title ? '-mr-2' : 'shadow-lift'}`}
              >
                <X size={20} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${padded ? 'px-5 py-5 sm:px-6' : ''}`}>{children}</div>
        {footer ? <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t border-ink/10 bg-mist/60 px-5 py-3.5 sm:px-6">{footer}</div> : null}
      </div>
      <style jsx>{`
        .modal-backdrop {
          animation: modal-fade 160ms ease-out;
        }
        .modal-panel {
          animation: modal-rise 220ms cubic-bezier(0.32, 0.72, 0, 1);
        }
        @keyframes modal-fade {
          from {
            opacity: 0;
          }
        }
        @keyframes modal-rise {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
        }
      `}</style>
    </div>,
    document.body
  );
}
