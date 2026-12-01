// components/admin/ConfirmModal.jsx — confirmation for destructive or irreversible actions.
// If `onConfirm` returns a promise (an async function), the window stays open with a
// spinner on its button until the action has finished, so it cannot be clicked twice
// and the admin can see that something is happening.
import { useState } from 'react';
import { AlertTriangle, Send } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Deletion',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  confirmText = 'Delete',
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  const [busy, setBusy] = useState(false);
  const isDanger = tone === 'danger';
  const Icon = isDanger ? AlertTriangle : Send;

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onConfirm?.();
    } catch (err) {
      // The action reports its own problems; the window closes either way.
      console.error('Confirmed action failed:', err);
    } finally {
      setBusy(false);
      onCancel?.();
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={busy ? undefined : onCancel}
      size="sm"
      hideClose
      labelledBy="confirm-title"
      footer={
        <>
          <button type="button" onClick={onCancel} disabled={busy} className="btn btn-outline btn-sm h-10">
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={busy}
            aria-busy={busy || undefined}
            className={`btn btn-sm h-10 ${isDanger ? 'border-danger bg-danger text-white hover:bg-danger/90' : 'btn-primary'}`}
          >
            {busy && <Spinner size={14} />}
            {confirmText}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isDanger ? 'bg-danger/10 text-danger' : 'bg-signal/30 text-ink'}`}>
          <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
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
