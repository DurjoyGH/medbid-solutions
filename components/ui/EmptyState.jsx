// components/ui/EmptyState.jsx
import Button from './Button';

/**
 * Empty / error state. Always points the person to a next step when one
 * exists (`action` = { label, href } or { label, onClick }).
 */
export default function EmptyState({ icon: Icon, title, description, action, secondaryAction, tone = 'neutral', className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-14 text-center sm:py-20 ${
        tone === 'error' ? 'border-danger/30 bg-danger/[0.03]' : 'border-ink/15 bg-mist/60'
      } ${className}`}
    >
      {Icon ? (
        <span
          className={`mb-5 flex h-14 w-14 items-center justify-center rounded-full ${
            tone === 'error' ? 'bg-danger/10 text-danger' : 'bg-white text-ink shadow-lift'
          }`}
        >
          <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
        </span>
      ) : null}
      {title ? <h2 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{title}</h2> : null}
      {description ? <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">{description}</p> : null}
      {action || secondaryAction ? (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {action ? (
            <Button href={action.href} onClick={action.onClick} variant={action.variant || 'primary'}>
              {action.label}
            </Button>
          ) : null}
          {secondaryAction ? (
            <Button href={secondaryAction.href} onClick={secondaryAction.onClick} variant="outline">
              {secondaryAction.label}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
