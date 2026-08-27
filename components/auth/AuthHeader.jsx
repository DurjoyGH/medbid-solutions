export default function AuthHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="text-center">
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B58900]">{eyebrow}</p>
      )}
      <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-3xl text-black md:text-4xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-black/70">
          {subtitle}
        </p>
      )}
    </div>
  );
}