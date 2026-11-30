// pages/unsubscribe.js — confirmation page reached from the link in an email.
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '@/components/layout/Layout';
import { findMarketingOption } from '@/lib/notifications/preferences';

export default function UnsubscribePage() {
  const { query, isReady } = useRouter();
  // The link is only read in the browser: its first render must match the server's.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ready = mounted && isReady;
  const [state, setState] = useState({ status: 'idle', error: '' });

  const option = findMarketingOption(query.c);
  const isInvalid = ready && !(option && query.u && query.t);

  const unsubscribe = async () => {
    setState({ status: 'saving', error: '' });
    try {
      await axios.post(`/api/email/unsubscribe?${new URLSearchParams({ u: query.u, c: query.c, t: query.t })}`);
      setState({ status: 'done', error: '' });
    } catch (err) {
      setState({ status: 'idle', error: err.response?.data?.error || 'Could not unsubscribe. Please try again.' });
    }
  };

  let title = 'Unsubscribe';
  let message = option ? `Stop receiving “${option.label}” emails from MedBid Solutions?` : 'Checking your link…';
  if (isInvalid) message = 'This unsubscribe link is not valid. If you have an account, you can manage your emails in your account settings.';
  if (state.status === 'done') {
    title = 'You are unsubscribed';
    message = `You will no longer receive “${option.label}” emails. To get them again, subscribe at the bottom of any page or use your account settings.`;
  }

  return (
    <>
      <Head>
        <title>Unsubscribe | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
        {/* The address holds a signed token: keep it out of outgoing referrers. */}
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Layout>
        <section className="container-page py-16 sm:py-24">
          <div className="card mx-auto max-w-md p-6 text-center sm:p-8" aria-live="polite">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{message}</p>
            {state.error ? <p className="field-error mt-3" role="alert">{state.error}</p> : null}
            <div className="mt-6 flex flex-col gap-2.5">
              {option && !isInvalid && state.status !== 'done' ? (
                <button type="button" onClick={unsubscribe} disabled={state.status === 'saving'} className="btn btn-primary btn-block">
                  {state.status === 'saving' ? 'Unsubscribing…' : 'Unsubscribe'}
                </button>
              ) : null}
              <Link href="/" className="btn btn-outline btn-block">
                Back to the store
              </Link>
              <Link href="/account/settings" className="text-[13px] font-semibold text-ink/60 underline underline-offset-4 hover:text-ink">
                Have an account? Manage email preferences
              </Link>
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
}
