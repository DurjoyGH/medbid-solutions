// components/ui/StatusPill.jsx
// One status vocabulary for storefront + admin, using only brand colours:
// signal = waiting on someone, ink = in progress, success = done,
// danger = stopped, muted = inactive/archived.
const TONES = {
  waiting: 'bg-signal/25 text-ochre ring-signal/60',
  progress: 'bg-ink/[0.06] text-ink ring-ink/20',
  transit: 'bg-ink text-white ring-ink',
  success: 'bg-success/10 text-success ring-success/30',
  danger: 'bg-danger/10 text-danger ring-danger/30',
  muted: 'bg-mist text-ink/55 ring-ink/10',
  highlight: 'bg-signal text-ink ring-signal',
};

const STATUS_TONE = {
  placed: 'waiting',
  pending: 'waiting',
  pending_payment: 'waiting',
  'pending payment': 'waiting',
  'coming soon': 'waiting',
  scheduled: 'waiting',
  open: 'waiting',
  new: 'waiting',
  requested: 'waiting',
  confirmed: 'progress',
  processing: 'progress',
  approved: 'progress',
  'in review': 'progress',
  shipped: 'transit',
  'out for delivery': 'transit',
  out_for_delivery: 'transit',
  'in transit': 'transit',
  invited: 'waiting',
  locked: 'danger',
  delivered: 'success',
  active: 'success',
  published: 'success',
  verified: 'success',
  completed: 'success',
  refunded: 'success',
  resolved: 'success',
  paid: 'success',
  cancelled: 'danger',
  canceled: 'danger',
  rejected: 'danger',
  failed: 'danger',
  'sold out': 'danger',
  returned: 'muted',
  inactive: 'muted',
  draft: 'muted',
  exhausted: 'muted',
  archived: 'muted',
  closed: 'muted',
  expired: 'muted',
  guest: 'highlight',
};

export function statusClasses(status) {
  const tone = STATUS_TONE[String(status || '').toLowerCase()] || 'muted';
  return `inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone]}`;
}

const humanize = (s) => String(s ?? '').replace(/_/g, ' ');

export default function StatusPill({ status, children, className = '' }) {
  return <span className={`${statusClasses(status)} capitalize ${className}`}>{children ?? humanize(status)}</span>;
}
