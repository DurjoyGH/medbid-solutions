import { AlertTriangle, X } from 'lucide-react';
import { AdminBtn } from './AdminShared';

export default function ConfirmModal({ isOpen, title = "Confirm Deletion", message = "Are you sure you want to delete this item? This action cannot be undone.", confirmText = "Delete", onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />

      <div className="relative w-full max-w-md bg-white p-6 shadow-2xl border border-[#272930]/30">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 text-black/50 transition hover:text-black"
        >
          <X size={18} />
        </button>

        <div className="flex items-start gap-4">
          <div className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center border-2 border-[#B3261E] text-[#B3261E]">
            <AlertTriangle size={18} strokeWidth={1.75} />
          </div>

          <div className="flex-1">
            <h3 className="font-['Archivo'] font-extrabold uppercase text-xl text-black mb-2">{title}</h3>
            <p className="text-sm leading-relaxed text-black/60 mb-6">{message}</p>

            <div className="flex items-center justify-end gap-3">
              <AdminBtn variant="ghost" onClick={onCancel}>
                Cancel
              </AdminBtn>
              <AdminBtn variant="danger" onClick={() => {
                onConfirm();
                onCancel();
              }}>
                {confirmText}
              </AdminBtn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
