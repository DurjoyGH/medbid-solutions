// components/account/InvoiceModal.jsx
import { useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import Modal from '@/components/ui/Modal';
import InvoiceDocument from './InvoiceDocument';

export default function InvoiceModal({ order, onClose }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [generatedAt] = useState(() => new Date());
  if (!order) return null;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const res = await fetch(`/api/orders/${order.orderId}/pdf`);
      if (!res.ok) throw new Error('Failed to download PDF');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${order.orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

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
          <button type="button" onClick={handleDownload} disabled={isDownloading} aria-busy={isDownloading || undefined} className="btn btn-primary btn-sm">
            <Download size={15} aria-hidden="true" /> {isDownloading ? 'Generating PDF…' : 'Download PDF'}
          </button>
        </>
      }
    >
      <div className="print-section p-1 sm:p-3">
        <InvoiceDocument order={order} generatedAt={generatedAt} />
      </div>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-section,
          .print-section * {
            visibility: visible;
          }
          .print-section {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </Modal>
  );
}
