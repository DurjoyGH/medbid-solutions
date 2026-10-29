import Loader from '@/components/ui/Loader';

export default function AuthButton({
  children,
  type = 'submit',
  loading = false,
  disabled,
  className = '',
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`flex w-full items-center justify-center gap-2 bg-[#272930] px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {loading && <Loader size={14} className="border-white/30 border-t-[#FFD400]" />}
      {children}
    </button>
  );
}