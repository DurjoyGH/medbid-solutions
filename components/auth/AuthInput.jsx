import { forwardRef } from 'react';

const AuthInput = forwardRef(function AuthInput(
  { label, type = 'text', placeholder, error, prefix, className = '', ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">
          {label}
        </label>
      )}

      <div className="flex">
        {prefix && (
          <span className="flex items-center border border-r-0 border-[#272930]/30 px-4 text-sm text-[#272930]/70 font-mono">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          placeholder={placeholder}
          className={`w-full border ${error ? 'border-[#B3261E]' : 'border-[#272930]/30 focus:border-[#272930]/70'} bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:outline-none transition-colors ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-[11px] text-[#B3261E]">{error}</p>}
    </div>
  );
});

export default AuthInput;