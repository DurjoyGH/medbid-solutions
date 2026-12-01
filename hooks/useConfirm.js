import { useMemo, useRef, useState } from 'react';
import ConfirmModalComponent from '@/components/admin/ConfirmModal';

export default function useConfirm() {
  const [isOpen, setIsOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({});

  const confirmDelete = (onConfirm, message = "Are you sure you want to delete this item? This action cannot be undone.", title = "Confirm Deletion", confirmText = "Delete") => {
    setModalConfig({ title, message, confirmText, onConfirm });
    setIsOpen(true);
  };

  /** For irreversible actions that are not deletions, e.g. sending email. */
  const confirmAction = ({ title, message, confirmText, onConfirm }) => {
    setModalConfig({ title, message, confirmText, onConfirm, tone: 'primary' });
    setIsOpen(true);
  };

  // One component for the life of the page, so the window keeps its own state (the
  // spinner) while the page behind it updates. It reads the latest settings from here.
  const latest = useRef({});
  latest.current = { isOpen, modalConfig, close: () => setIsOpen(false) };
  const ConfirmModal = useMemo(
    () =>
      function ConfirmModal() {
        const { isOpen: open, modalConfig: config, close } = latest.current;
        return (
          <ConfirmModalComponent
            isOpen={open}
            title={config.title}
            message={config.message}
            confirmText={config.confirmText}
            tone={config.tone}
            onConfirm={config.onConfirm}
            onCancel={close}
          />
        );
      },
    []
  );

  return { confirmDelete, confirmAction, ConfirmModal };
}
