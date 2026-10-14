// components/account/OrderTrackingTimeline.jsx
import { Clock, Package, Truck, CheckCircle } from 'lucide-react';
import { STATUS_STYLES } from '@/data/account/accountData';

const TRACK_STEPS = [
  { id: 'placed', label: 'Order Placed', icon: Clock },
  { id: 'confirmed', label: 'Confirmed', icon: Package },
  { id: 'shipped', label: 'Shipped', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const STATUS_STEP_MAP = {
  placed: 0,
  Placed: 0,
  confirmed: 1,
  Confirmed: 1,
  processing: 1,
  Processing: 1,
  shipped: 2,
  Shipped: 2,
  out_for_delivery: 2,
  'Out for Delivery': 2,
  delivered: 3,
  Delivered: 3,
};

export default function OrderTrackingTimeline({ order }) {
  const isCancelled = order.status === 'Cancelled';
  const isReturned = order.status === 'Returned';
  const currentStep = STATUS_STEP_MAP[order.status] ?? 0;

  return (
    <div className="border-2 border-black p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-mono text-lg font-bold text-black">{order.orderId}</p>
          <p className="text-[11px] text-black/50">Ordered on {new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
        <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${STATUS_STYLES[order.status] || STATUS_STYLES['Processing']}`}>
          {order.status}
        </span>
      </div>

      {isCancelled ? (
        <div className="border-2 border-[#B3261E]/30 bg-[#B3261E]/5 px-4 py-3 text-sm text-[#B3261E]">
          This order has been cancelled.
        </div>
      ) : isReturned ? (
        <div className="border-2 border-black/20 bg-black/5 px-4 py-3 text-sm text-black/70">
          This order has been returned. Contact support if you have questions about your refund.
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-5 top-5 h-[calc(100%-40px)] w-[2px] bg-black/15" />

          <div className="space-y-8">
            {TRACK_STEPS.map((step, index) => {
              const Icon = step.icon;
              const isDone = index <= currentStep;
              return (
                <div key={step.id} className="relative flex items-start gap-5">
                  <div
                    className={`relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 transition ${
                      isDone
                        ? 'border-black bg-black text-[#FFD400]'
                        : 'border-black/25 bg-white text-black/40'
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.75} />
                  </div>
                  <div className="pt-2">
                    <p className={`text-sm font-bold ${isDone ? 'text-black' : 'text-black/40'}`}>
                      {step.label}
                    </p>
                    {isDone && index === currentStep && (
                      <p className="mt-0.5 text-[11px] text-black/50">Current status</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {order.pathao?.consignment_id && (
        <p className="mt-6 border-t-2 border-black/10 pt-4 text-[11px] text-black/50">
          Courier tracking reference: <span className="font-mono text-black">{order.pathao.consignment_id}</span>
        </p>
      )}
    </div>
  );
}
