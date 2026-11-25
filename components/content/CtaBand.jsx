// components/content/CtaBand.jsx — closing call-to-action for informational pages.
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function CtaBand({ icon: Icon, title, body, href, label }) {
  return (
    <section className="container-page pb-16 sm:pb-20">
      <div className="relative flex flex-col items-start gap-5 overflow-hidden rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-10">
        {Icon ? (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-signal text-ink">
            <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
          </span>
        ) : null}
        <div className="flex-1">
          <h2 className="font-display text-2xl font-extrabold tracking-tight">{title}</h2>
          {body ? <p className="mt-1.5 text-[15px] text-white/65">{body}</p> : null}
        </div>
        <Link href={href} className="btn btn-signal btn-lg">
          {label} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
