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
        className={`w-full border border-black/30 bg-transparent px-4 py-3 text-sm text-black placeholder:text-black/50 focus:border-black focus:outline-none ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#B3261E]">{error}</p>}
    </div>
  );
});

export default Input;