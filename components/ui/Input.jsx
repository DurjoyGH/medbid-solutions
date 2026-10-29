import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { type = 'text', placeholder, className = '', error, ...props },
  ref
) {
  return (
    <div className="w-full">
      <input
        ref={ref}
        type={type}
        placeholder={placeholder}
        className={`w-full border border-[#272930]/25 bg-transparent px-4 py-3 text-sm text-[#272930] placeholder:text-[#272930]/40 focus:border-[#272930]/60 focus:outline-none ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#B3261E]">{error}</p>}
    </div>
  );
});

export default Input;