// components/admin/SendToPathaoButton.js
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Truck } from 'lucide-react';

export default function SendToPathaoButton({ order, onSuccess }) {
  const [loading, setLoading] = useState(false);

  if (order.pathao?.consignment_id) {
    return (
      <div className="border border-green-800/20 bg-green-800/5 px-4 py-3 text-sm text-green-800">
        Parcel created — Consignment ID: <strong>{order.pathao.consignment_id}</strong>
        <br />
        Status: {order.pathao.order_status}
      </div>
    );
  }

  const handleSend = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`/api/admin/orders/${order.orderId}/create-parcel`);
      toast.success(`Parcel created: ${res.data.order.pathao.consignment_id}`);
      onSuccess?.(res.data.order);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create parcel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSend}
      disabled={loading}
      className="flex items-center gap-2 bg-[#4A1D11] px-5 py-3 text-[11px] uppercase tracking-[0.2em] text-[#ECE5DB] transition hover:bg-[#3a160d] disabled:opacity-60"
    >
      <Truck size={14} strokeWidth={1.5} />
      {loading ? 'Sending...' : 'Send to Pathao'}
    </button>
  );
}