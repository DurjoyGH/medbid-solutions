// components/account/AccountPageHeader.jsx
export default function AccountPageHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-ink/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="heading-display text-[28px] text-ink sm:text-[34px]">{title}</h1>
        {description ? <p className="mt-1.5 text-sm text-ink/60">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}
