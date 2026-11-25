// components/auth/AuthButton.jsx
import Spinner from '@/components/ui/Spinner';

export default function AuthButton({ children, type = 'submit', loading = false, disabled, className = '', onClick }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined} className={`btn btn-primary btn-lg btn-block ${className}`}>
      {loading && <Spinner size={16} />}
      {children}
    </button>
  );
}
