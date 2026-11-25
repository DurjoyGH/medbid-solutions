// components/auth/AuthDivider.jsx
export default function AuthDivider({ label = 'OR' }) {
  return (
    <div className="my-6 flex items-center gap-4" role="separator" aria-label={label}>
      <div className="h-px flex-1 bg-ink/10" />
      <span className="text-xs font-medium text-ink/45">{label}</span>
      <div className="h-px flex-1 bg-ink/10" />
    </div>
  );
}
