// Eight steps in a fixed grid, so the bar fits every width without scrolling.
import { Check } from 'lucide-react';

export default function WizardStepper({ steps, current, errorSteps, canOpen, onSelect }) {
  return (
    <nav aria-label="Product steps" className="shrink-0 border-b border-ink/10 bg-mist px-2 py-3 sm:px-4">
      <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, index) => {
          const active = current === step.id;
          const hasError = errorSteps.has(step.id);
          const done = current > step.id && !hasError;

          let circle = 'border-ink/20 bg-white text-ink/50';
          if (hasError) circle = 'border-danger bg-danger text-white';
          else if (active) circle = 'border-ink bg-ink text-signal';
          else if (done) circle = 'border-ink bg-signal text-ink';

          return (
            <li key={step.id} className="relative min-w-0">
              {index > 0 && (
                <span aria-hidden="true" className={`absolute right-1/2 top-4 h-0.5 w-full ${current >= step.id ? 'bg-ink' : 'bg-ink/15'}`} />
              )}
              <button
                type="button"
                onClick={() => onSelect(step.id)}
                disabled={!canOpen(step.id)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Step ${step.id}: ${step.label}${hasError ? ' (has errors)' : ''}`}
                className="relative z-10 flex w-full flex-col items-center gap-1.5 disabled:cursor-not-allowed"
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${circle}`}>
                  {hasError ? '!' : done ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : step.id}
                </span>
                <span className={`hidden w-full truncate px-0.5 text-center text-[11px] font-semibold sm:block ${hasError ? 'text-danger' : active ? 'text-ink' : 'text-ink/50'}`}>
                  {step.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-xs font-semibold text-ink/60 sm:hidden">
        Step {current} of {steps.length} · {steps[current - 1].label}
      </p>
    </nav>
  );
}
