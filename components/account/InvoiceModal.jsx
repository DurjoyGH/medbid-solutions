// components/account/InvoiceModal.jsx
import { useState } from 'react';
import { Download } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import InvoiceDocument from './InvoiceDocument';

export default function InvoiceModal({ order, onClose }) {
  const [generatedAt] = useState(() => new Date());
  if (!order) return null;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Order Invoice"
      description={`#${order.orderId}`}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">
            Close
          </button>
          {/* A page of its own prints reliably; a dialog does not. */}
          <a href={`/invoice/${order.orderId}?print=1`} target="_blank" rel="noopener" className="btn btn-primary btn-sm">
            <Download size={15} aria-hidden="true" /> Download PDF
          </a>
        </>
      }
    >
      <div className="p-1 sm:p-3">
        <InvoiceDocument order={order} generatedAt={generatedAt} />
      </div>
    </Modal>
  );
}
