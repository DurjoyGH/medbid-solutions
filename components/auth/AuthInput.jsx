// components/auth/AuthInput.jsx — a labelled text box, with an icon inside on the left when given.
import { forwardRef, useId } from 'react';
import { AUTH_FIELD, AUTH_ICON, AUTH_LABEL } from './fieldStyles';

const AuthInput = forwardRef(function AuthInput({ label, type = 'text', placeholder, error, prefix, hint, icon: Icon, className = '', id, ...props }, ref) {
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
      <div className="relative flex">
        {Icon && !prefix ? <Icon size={18} strokeWidth={1.75} aria-hidden="true" className={AUTH_ICON} /> : null}
        {prefix && (
          <span className="tabular flex shrink-0 items-center rounded-l-[10px] border border-r-0 border-ink/15 bg-mist px-3.5 text-[15px] font-semibold text-ink/70">{prefix}</span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          spellCheck={type === 'email' ? false : undefined}
          className={`${AUTH_FIELD} ${Icon && !prefix ? 'pl-12' : 'pl-4'} pr-4 ${prefix ? 'rounded-l-none' : ''} ${className}`}
          {...props}
        />
      </div>
      {hint && !error ? <p className="field-hint">{hint}</p> : null}
      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});

export default AuthInput;
