import Counter from '@/models/Counter';

// findByIdAndUpdate with $inc is itself an atomic MongoDB operation —
// concurrent order placements never receive the same number, without
// needing a transaction of their own.
export async function getNextOrderNumber() {
  const counter = await Counter.findByIdAndUpdate('orderId', { $inc: { seq: 1 } }, { new: true, upsert: true });
  return `ORD-${counter.seq}`;
}
