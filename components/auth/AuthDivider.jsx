// components/auth/AuthDivider.jsx
export default function AuthDivider({ label = 'OR' }) {
  return (
    <div className="mb-3 mt-[22px] flex items-center gap-5" role="separator" aria-label={label}>
      <div className="h-px flex-1 bg-ink/10" />
      <span className="text-[13px] font-semibold tracking-wide text-ink/55">{label}</span>
      <div className="h-px flex-1 bg-ink/10" />
    </div>
  );
}
