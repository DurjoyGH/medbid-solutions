import { useState } from "react";
import { FiLoader, FiEye, FiEyeOff } from "react-icons/fi";

/** Page section header with optional action button */
export function AdminPageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-['PP_New_Editorial'] text-2xl text-[#4A1D11]">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-[#4A1D11]/50">{subtitle}</p>
        )}
      </div>
      {action && <div className="mt-3 sm:mt-0">{action}</div>}
    </div>
  );
}

/** Primary action button */
export function AdminBtn({ children, onClick, type = "button", variant = "primary", disabled = false, className = "" }) {
  const base = "inline-flex items-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-all duration-150 focus:outline-none";
  const variants = {
    primary: "bg-[#4A1D11] text-[#ECE5DB] hover:bg-[#3a160d] disabled:opacity-50",
    ghost: "border border-[#4A1D11]/30 text-[#4A1D11]/80 hover:border-[#4A1D11] hover:text-[#4A1D11]",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

/** Card wrapper */
export function AdminCard({ children, className = "" }) {
  return (
    <div className={`bg-white border border-[#4A1D11]/10 p-5 ${className}`}>
      {children}
    </div>
  );
}

/** Stat card */
export function StatCard({ label, value, icon: Icon, delta }) {
  return (
    <AdminCard className="flex items-center justify-between">
      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#4A1D11]/50">{label}</p>
        <p className="mt-1 font-['PP_New_Editorial'] text-2xl text-[#4A1D11]">{value}</p>
        {delta && (
          <p className={`mt-1 text-[10px] ${delta.startsWith("+") ? "text-emerald-600" : "text-red-500"}`}>
            {delta} vs last month
          </p>
        )}
      </div>
      {Icon && (
        <div className="flex h-11 w-11 items-center justify-center border border-[#4A1D11]/15 text-[#4A1D11]/40">
          <Icon size={18} />
        </div>
      )}
    </AdminCard>
  );
}

/** Status badge */
export function StatusBadge({ status }) {
  const map = {
    active:      "bg-emerald-50 text-emerald-700 border-emerald-200",
    inactive:    "bg-gray-50 text-gray-500 border-gray-200",
    pending:     "bg-amber-50 text-amber-700 border-amber-200",
    delivered:   "bg-emerald-50 text-emerald-700 border-emerald-200",
    shipped:     "bg-blue-50 text-blue-700 border-blue-200",
    processing:  "bg-violet-50 text-violet-700 border-violet-200",
    cancelled:   "bg-red-50 text-red-600 border-red-200",
    "coming soon": "bg-amber-50 text-amber-700 border-amber-200",
    "sold out":  "bg-red-50 text-red-600 border-red-200",
    draft:       "bg-gray-50 text-gray-500 border-gray-200",
    scheduled:   "bg-violet-50 text-violet-700 border-violet-200",
    published:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  const cls = map[status?.toLowerCase()] || "bg-gray-50 text-gray-500 border-gray-200";
  return (
    <span className={`inline-block border px-2 py-0.5 text-[9px] uppercase tracking-[0.15em] ${cls}`}>
      {status}
    </span>
  );
}

/** Responsive table wrapper */
export function AdminTable({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[#4A1D11]/12">
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4A1D11]/50 whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#4A1D11]/8">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }) {
  return <td className={`px-4 py-3 text-[#4A1D11]/80 ${className}`}>{children}</td>;
}

/** Search input */
export function AdminSearch({ value, onChange, placeholder = "Search…" }) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[12px] text-[#4A1D11] placeholder:text-[#4A1D11]/40 focus:border-[#4A1D11]/60 focus:outline-none"
    />
  );
}

/** Select dropdown */
export function AdminSelect({ value, onChange, options, className = "" }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`border border-[#4A1D11]/20 bg-white px-3 py-2 text-[12px] text-[#4A1D11] focus:border-[#4A1D11]/60 focus:outline-none ${className}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/** Form field wrapper */
export function AdminField({ label, required, children }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] uppercase tracking-[0.18em] text-[#4A1D11]/70">
        {label}{required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

/** Text input */
export function AdminInput({ value, onChange, placeholder, type = "text", className = "" }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const currentType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="relative w-full">
      <input
        type={currentType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] placeholder:text-[#4A1D11]/30 focus:border-[#4A1D11]/60 focus:outline-none ${isPassword ? "pr-10" : ""} ${className}`}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-[#4A1D11]/50 hover:text-[#4A1D11]"
        >
          {showPassword ? <FiEyeOff size={14} /> : <FiEye size={14} />}
        </button>
      )}
    </div>
  );
}

/** Textarea */
export function AdminTextarea({ value, onChange, placeholder, rows = 4, className = "" }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={`w-full border border-[#4A1D11]/20 bg-white px-3 py-2 text-[13px] text-[#4A1D11] placeholder:text-[#4A1D11]/30 focus:border-[#4A1D11]/60 focus:outline-none resize-none ${className}`}
    />
  );
}

/** Empty state */
export function EmptyState({ message = "No data found." }) {
  return (
    <div className="py-16 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#4A1D11]/35">{message}</p>
    </div>
  );
}

/** Section title within a page */
export function SectionTitle({ children }) {
  return (
    <h3 className="mb-4 border-b border-[#4A1D11]/12 pb-3 text-[10px] uppercase tracking-[0.22em] text-[#4A1D11]/60">
      {children}
    </h3>
  );
}

export function AdminLoading() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <FiLoader className="animate-spin text-[#4A1D11] text-3xl" />
    </div>
  );
}
