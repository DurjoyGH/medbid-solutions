import { useState } from 'react';
import ConfirmModalComponent from '@/components/admin/ConfirmModal';

export default function useConfirm() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({});

  const confirmDelete = (onConfirm, message = "Are you sure you want to delete this item? This action cannot be undone.", title = "Confirm Deletion", confirmText = "Delete") => {
    setModalConfig({ title, message, confirmText, onConfirm });
    setIsOpen(true);
  };

  const ConfirmModal = () => (
    <ConfirmModalComponent
      isOpen={isOpen}
      title={modalConfig.title}
      message={modalConfig.message}
      confirmText={modalConfig.confirmText}
      onConfirm={modalConfig.onConfirm}
      onCancel={() => setIsOpen(false)}
    />
  );

  return { confirmDelete, ConfirmModal };
}
