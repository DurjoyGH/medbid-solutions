// components/orders/OrderTrackingStatus.js
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Truck, RefreshCw } from 'lucide-react';

const STATUS_LABELS = {
  Pending: 'Order Received',
  Pickup_Requested: 'Pickup Requested',
  Assigned_for_Pickup: 'Assigned for Pickup',
  Picked: 'Picked Up',
  In_Transit: 'In Transit',
  Delivered: 'Delivered',
  Returned: 'Returned',
};

export default function OrderTrackingStatus({ orderId, initialStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);

  if (!status) return null;

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/orders/${orderId}/track`);
      setStatus(res.data.order_status);
    } catch {
      toast.error('Could not fetch latest status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-between border-2 border-black px-4 py-3">
      <div className="flex items-center gap-2.5">
        <Truck size={16} strokeWidth={1.75} className="text-black/60" />
        <span className="text-sm text-black font-bold">
          {STATUS_LABELS[status] || status}
        </span>
      </div>
      <button
        onClick={handleRefresh}
        disabled={loading}
        className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-black/60 hover:text-black"
      >
        <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
        Refresh
      </button>
    </div>
  );
}