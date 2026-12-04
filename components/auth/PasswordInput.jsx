// components/auth/PasswordInput.jsx — a password box with a lock icon and a show/hide button.
import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { AUTH_FIELD, AUTH_ICON, AUTH_LABEL } from './fieldStyles';

const PasswordInput = forwardRef(function PasswordInput({ label, placeholder, error, className = '', id, ...props }, ref) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className={AUTH_LABEL}>
          {label}
        </label>
      )}
      <div className="relative">
        <LockKeyhole size={20} strokeWidth={1.75} aria-hidden="true" className={AUTH_ICON} />
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${AUTH_FIELD} pl-[62px] pr-14 ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-14 items-center justify-center rounded-r-[10px] text-ink/55 hover:text-ink"
        >
          {visible ? <EyeOff size={20} strokeWidth={1.75} aria-hidden="true" /> : <Eye size={20} strokeWidth={1.75} aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

export default PasswordInput;
