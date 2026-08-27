import { FiAlertTriangle, FiX } from 'react-icons/fi';
import { AdminBtn } from './AdminShared';

export default function ConfirmModal({ isOpen, title = "Confirm Deletion", message = "Are you sure you want to delete this item? This action cannot be undone.", confirmText = "Delete", onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#4A1D11]/40 backdrop-blur-sm" onClick={onCancel} />
      
      <div className="relative w-full max-w-md bg-[#FAF7F2] p-6 shadow-2xl border border-[#4A1D11]/15">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 text-[#4A1D11]/50 hover:text-[#4A1D11] transition"
        >
          <FiX size={18} />
        </button>
        
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-600 mt-1">
            <FiAlertTriangle size={20} />
          </div>
          
          <div className="flex-1">
            <h3 className="font-['PP_New_Editorial'] text-2xl text-[#4A1D11] mb-2">{title}</h3>
            <p className="text-sm text-[#4A1D11]/70 leading-relaxed mb-6">{message}</p>
            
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
