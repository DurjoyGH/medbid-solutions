// components/auth/AuthDivider.jsx
export default function AuthDivider({ label = 'OR' }) {
  return (
    <div className="my-6 flex items-center gap-4">
      <div className="h-px flex-1 bg-black/15" />
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">{label}</span>
      <div className="h-px flex-1 bg-black/15" />
    </div>
  );
}
