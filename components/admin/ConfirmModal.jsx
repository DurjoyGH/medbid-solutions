// components/admin/ConfirmModal.jsx — destructive-action confirmation.
import { AlertTriangle } from 'lucide-react';
import Modal from '@/components/ui/Modal';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  confirmText = 'Delete',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={isOpen}
      onClose={onCancel}
      size="sm"
      hideClose
      labelledBy="confirm-title"
      footer={
        <>
          <button type="button" onClick={onCancel} className="btn btn-outline btn-sm h-10">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onCancel?.();
            }}
            className="btn btn-sm h-10 border-danger bg-danger text-white hover:bg-danger/90"
          >
            {confirmText}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div>
          <h2 id="confirm-title" className="font-display text-lg font-extrabold tracking-tight text-ink">
            {title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{message}</p>
        </div>
      </div>
    </Modal>
  );
}
