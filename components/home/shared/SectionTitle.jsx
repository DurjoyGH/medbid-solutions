export default function SectionTitle({ eyebrow, title, description, align = 'left', className = '' }) {
  const alignClass = align === 'center' ? 'items-center text-center' : 'items-start text-left';

  return (
    <div className={`flex flex-col ${alignClass} ${className}`}>
      {eyebrow && (
        <span className="text-xs font-bold uppercase tracking-[0.3em] text-[#B58900]">
          {eyebrow}
        </span>
      )}
      {title && (
        <h2 className="mt-3 font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
          {title}
        </h2>
      )}
      {description && (
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-black/70">{description}</p>
      )}
    </div>
  );
}