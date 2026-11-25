// components/auth/AuthHeader.jsx
export default function AuthHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="text-left">
      {eyebrow && <p className="text-sm font-semibold text-ochre">{eyebrow}</p>}
      <h1 className="heading-display mt-1.5 text-[30px] text-ink sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2.5 text-[15px] leading-relaxed text-ink/60">{subtitle}</p>}
    </div>
  );
}
