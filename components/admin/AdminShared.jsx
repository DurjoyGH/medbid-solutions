// components/admin/AdminShared.jsx
import { useState } from "react";
import { Loader2, Eye, EyeOff } from "lucide-react";

/** Page section header with optional action button */
export function AdminPageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-[#272930]/20 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-['Archivo'] font-extrabold uppercase text-2xl text-[#272930]">{title}</h2>
        {subtitle && (
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#272930]/50">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

/** Primary action button */
export function AdminBtn({ children, onClick, type = "button", variant = "primary", disabled = false, className = "" }) {
  const base = "inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] transition disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-[#272930] text-white hover:bg-[#FFD400] hover:text-[#272930] disabled:opacity-50",
    ghost: "border border-[#272930]/30 text-[#272930] hover:bg-[#272930] hover:text-white disabled:opacity-50",
    danger: "border border-[#B3261E] text-[#B3261E] hover:bg-[#B3261E] hover:text-white disabled:opacity-50",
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
    <div className={`bg-white border border-[#272930]/25 p-5 ${className}`}>
      {children}
    </div>
  );
}

/** Stat card */
export function StatCard({ label, value, icon: Icon, delta }) {
  return (
    <AdminCard className="flex items-center justify-between gap-4">
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-black/50" title={label}>{label}</p>
        <p className="mt-1 truncate font-['Archivo'] font-extrabold text-3xl text-black" title={value}>{value}</p>
        {delta && (
          <p className={`mt-1 truncate text-[10px] font-bold ${delta.startsWith("+") ? "text-[#2E6B34]" : "text-[#B3261E]"}`}>
            {delta} vs last month
          </p>
        )}
      </div>
      {Icon && (
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center border border-[#272930]/30 text-[#272930]">
          <Icon size={18} strokeWidth={1.75} />
        </div>
      )}
    </AdminCard>
  );
}

/** Status badge */
export function StatusBadge({ status }) {
  const map = {
    active:       "text-[#2E6B34] border-[#2E6B34]",
    inactive:     "text-black/40 border-black/25",
    pending:      "text-[#8A6B00] border-[#FFD400]",
    placed:       "text-[#8A6B00] border-[#FFD400]",
    confirmed:    "text-[#0284C7] border-[#0284C7]",
    delivered:    "text-[#2E6B34] border-[#2E6B34]",
    shipped:      "text-[#1D4ED8] border-[#1D4ED8]",
    processing:   "bg-[#FFD400] text-black border-black",
    cancelled:    "text-[#B3261E] border-[#B3261E]",
    returned:     "text-[#6B46C1] border-[#6B46C1]",
    "coming soon": "text-[#8A6B00] border-[#FFD400]",
    "sold out":   "bg-black text-white border-black",
    draft:        "text-black/40 border-black/25",
    scheduled:    "text-[#6B46C1] border-[#6B46C1]",
    exhausted:    "text-black/50 border-black/30 bg-black/5",
    published:    "text-[#2E6B34] border-[#2E6B34]",
    guest:        "text-[#6B46C1] border-[#6B46C1] bg-purple-50",
    verified:     "text-[#2E6B34] border-[#2E6B34] bg-emerald-50",
  };
  const cls = map[status?.toLowerCase()] || "text-black/40 border-black/25";
  return (
    <span className={`inline-block border bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] ${cls}`}>
      {status}
    </span>
  );
}

/** Responsive table wrapper */
export function AdminTable({ headers, children }) {
  return (
    <div className="overflow-x-auto border border-[#272930]/25">
      <table className="w-full text-left text-sm">
        <thead className="bg-[#272930] text-white">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 text-[9px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className = "" }) {
  return <td className={`px-4 py-3 text-black/80 ${className}`}>{children}</td>;
}

/** Search input */
export function AdminSearch({ value, onChange, placeholder = "Search…" }) {
  return (
    <input
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-white px-3 py-2.5 text-[13px] text-[#272930] placeholder:text-[#272930]/40 focus:outline-none transition-colors"
    />
  );
}

/** Select dropdown */
export function AdminSelect({ value, onChange, options, className = "" }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className={`border border-[#272930]/30 focus:border-[#272930]/70 bg-white px-3 py-2.5 text-[13px] text-[#272930] focus:outline-none transition-colors ${className}`}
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
      <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-black/70">
        {label}{required && <span className="ml-0.5 text-[#B3261E]">*</span>}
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
        className={`w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-white px-3 py-2.5 text-[13px] text-[#272930] placeholder:text-[#272930]/40 focus:outline-none transition-colors ${isPassword ? "pr-10" : ""} ${className}`}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-black/50 hover:text-black"
        >
          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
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
      className={`w-full border border-[#272930]/30 focus:border-[#272930]/70 bg-white px-3 py-2.5 text-[13px] text-[#272930] placeholder:text-[#272930]/40 focus:outline-none resize-none transition-colors ${className}`}
    />
  );
}

/** Empty state */
export function EmptyState({ message = "No data found." }) {
  return (
    <div className="border border-dashed border-[#272930]/20 py-16 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#272930]/40">{message}</p>
    </div>
  );
}

/** Section title within a page */
export function SectionTitle({ children }) {
  return (
    <h3 className="mb-4 border-b border-[#272930]/20 pb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#272930]/70">
      {children}
    </h3>
  );
}

export function AdminLoading({ text = "Loading..." }) {
  return (
    <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4">
      {/* Top Shape */}
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-[spin_3s_linear_infinite] border-4 border-[#272930]" />
        <div className="absolute inset-2 animate-[spin_1.5s_linear_reverse_infinite] border-4 border-[#FFD400] bg-black" />
        <div className="absolute h-2 w-2 animate-pulse bg-[#FFD400]" />
      </div>
      
      {/* Middle Text (pl-[0.3em] compensates for tracking offset) */}
      <p className="animate-pulse pl-[0.3em] font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-black">
        {text}
      </p>
      
      {/* Bottom Shape */}
      <div className="flex gap-1.5">
        <div className="h-1.5 w-1.5 animate-bounce bg-black" style={{ animationDelay: '0ms' }} />
        <div className="h-1.5 w-1.5 animate-bounce bg-black" style={{ animationDelay: '150ms' }} />
        <div className="h-1.5 w-1.5 animate-bounce bg-black" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}
