// components/admin/orders/orderLabels.js — how statuses are written on the orders screen.
import { PAYMENT_STATUSES } from '@/lib/orders/status';

export const statusText = (status) => String(status || '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

export const paymentLabel = (status) => PAYMENT_STATUSES[status]?.label || '—';
export const paymentTone = (status) => PAYMENT_STATUSES[status]?.tone || 'text-ink/55';
