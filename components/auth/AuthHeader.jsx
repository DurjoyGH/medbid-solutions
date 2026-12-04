// components/auth/AuthHeader.jsx — the small highlighted line, the title and the help text above a form.
export default function AuthHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="text-left">
      {eyebrow && (
        <p className="w-fit bg-[linear-gradient(transparent_48%,var(--color-signal)_48%,var(--color-signal)_96%,transparent_96%)] px-0.5 text-[17px] font-bold text-[#5c4700]">
          {eyebrow}
        </p>
      )}
      <h1 className="heading-display mt-0.5 text-[36px] leading-[1.12] text-ink sm:text-[44px] lg:text-[50px]">{title}</h1>
      {subtitle && <p className="mt-2.5 text-base leading-relaxed text-ink/60 sm:text-[17px] lg:-mr-3 lg:text-base">{subtitle}</p>}
    </div>
  );
}
