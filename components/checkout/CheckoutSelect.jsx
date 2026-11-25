// components/checkout/CheckoutSelect.jsx — labelled, searchable select (cities, zones, areas).
import { useId } from 'react';
import Select from '@/components/ui/Select';

export default function CheckoutSelect({ label, value, onChange, options, placeholder, error, disabled }) {
  const id = useId();

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <Select
        id={id}
        value={value}
        // hand back the option's original value (it may be a number)
        onChange={(e) => onChange(options.find((o) => String(o.value) === e.target.value)?.value)}
        options={options}
        placeholder={placeholder}
        searchable={options.length > 8}
        disabled={disabled}
        aria-invalid={error ? 'true' : undefined}
        className={error ? '!border-danger' : ''}
      />
    </div>
  );
}
