import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const PasswordInput = forwardRef(function PasswordInput(
  { label, placeholder, error, className = '', ...props },
  ref
) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-black/70">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          ref={ref}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          className={`w-full border-2 ${error ? 'border-[#B3261E]' : 'border-black'} bg-transparent px-4 py-3 pr-11 text-sm text-black placeholder:text-black/40 focus:outline-none ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-black/60 hover:text-black"
        >
          {visible ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-[11px] text-[#B3261E]">{error}</p>}
    </div>
  );
});

export default PasswordInput;