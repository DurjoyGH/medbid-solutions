import Spinner from '@/components/ui/Spinner';

export default function AuthButton({ children, type = 'submit', loading = false, disabled, className = '', onClick }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`btn btn-primary btn-block h-12 rounded-[10px] text-base font-bold ${className}`}
    >
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}
