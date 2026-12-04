// components/auth/AuthHeader.jsx — the small highlighted line, the title and the help text above a form.
export default function AuthHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="text-left">
      {eyebrow && (
        <p className="w-fit bg-[linear-gradient(transparent_48%,var(--color-signal)_48%,var(--color-signal)_96%,transparent_96%)] px-0.5 text-sm font-bold text-[#5c4700]">
          {eyebrow}
        </p>
      )}
      <h1 className="heading-display mt-0.5 text-[32px] leading-[1.12] text-ink sm:text-[38px] lg:text-[40px]">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-ink/60 lg:-mr-3 lg:text-[14.5px]">{subtitle}</p>}
    </div>
  );
}
