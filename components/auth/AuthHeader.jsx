export default function AuthHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="text-left">
      {eyebrow && (
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#B58900]">{eyebrow}</p>
      )}
      <h1 className="mt-2 font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-2 text-sm leading-relaxed text-black/60">
          {subtitle}
        </p>
      )}
    </div>
  );
}