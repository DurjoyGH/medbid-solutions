// components/content/PolicySections.jsx
// Long-form policy content with an on-page contents list (desktop sticky).
import { Check } from 'lucide-react';

const slug = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/(^-|-$)/g, '');

export default function PolicySections({ sections, itemsKey = 'items', bodyKey = 'text' }) {
  return (
    <div className="container-page py-14 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-3 text-[13px] font-semibold text-ink/50">On this page</p>
            <ul className="space-y-0.5 border-l border-ink/10">
              {sections.map((section) => (
                <li key={section.title}>
                  <a href={`#${slug(section.title)}`} className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-ink/65 transition-colors hover:border-signal hover:text-ink">
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="space-y-12">
          {sections.map((section) => (
            <section key={section.title} id={slug(section.title)} aria-labelledby={`${slug(section.title)}-h`}>
              <h2 id={`${slug(section.title)}-h`} className="border-b border-ink/10 pb-3 font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                {section.title}
              </h2>
              <ul className="mt-5 space-y-5">
                {(section[itemsKey] || []).map((item, i) => (
                  <li key={item.heading || i} className="flex gap-3.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal text-ink" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <div>
                      {item.heading ? <h3 className="text-[15px] font-semibold text-ink">{item.heading}</h3> : null}
                      <p className={`text-[15px] leading-relaxed text-ink/70 ${item.heading ? 'mt-1' : ''}`}>{item[bodyKey]}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
