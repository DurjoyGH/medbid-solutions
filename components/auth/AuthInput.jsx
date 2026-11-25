// components/auth/AuthInput.jsx
import { forwardRef, useId } from 'react';

const AuthInput = forwardRef(function AuthInput({ label, type = 'text', placeholder, error, prefix, hint, className = '', id, ...props }, ref) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      )}
      <div className="flex">
        {prefix && (
          <span className="tabular flex shrink-0 items-center rounded-l-lg border border-r-0 border-ink/20 bg-mist px-3.5 text-sm font-medium text-ink/70">{prefix}</span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          spellCheck={type === 'email' ? false : undefined}
          className={`field ${prefix ? '!rounded-l-none' : ''} ${className}`}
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
