// components/home/Newsletter/NewsletterSection.jsx
import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { BellRing } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function NewsletterSection() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  // Stays on screen: the reader still has to confirm by email.
  const [sent, setSent] = useState('');

  const onSubmit = async ({ email }) => {
    setSent('');
    try {
      const { data } = await axios.post('/api/newsletter/subscribe', { email });
      setSent(data.message);
      reset();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not subscribe right now. Please try again.');
    }
  };

  return (
    <section aria-labelledby="restock-heading" className="border-t border-ink/10 bg-mist">
      <div className="container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between md:py-12">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-signal text-ink">
            <BellRing size={22} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h2 id="restock-heading" className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              Get notified when new stock lands
            </h2>
            <p className="mt-1 text-sm text-ink/60">New arrivals and offers by email. Unsubscribe at any time.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full md:max-w-md">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="restock-email" className="sr-only">
              Email address
            </label>
            <input
              id="restock-email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              placeholder="you@example.com"
              maxLength={254}
              aria-invalid={errors.email ? 'true' : undefined}
              aria-describedby={errors.email ? 'restock-email-error' : undefined}
              className="field"
              {...register('email', {
                required: 'Enter your email address.',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address, like name@example.com.' },
              })}
            />
            <Button type="submit" loading={isSubmitting} className="sm:w-auto">
              Subscribe
            </Button>
          </div>
          {errors.email ? (
            <p id="restock-email-error" role="alert" className="field-error">
              {errors.email.message}
            </p>
          ) : null}
          <p role="status" className={sent ? 'mt-2 text-[13px] font-medium text-success' : 'sr-only'}>
            {sent}
          </p>
        </form>
      </div>
    </section>
  );
}
