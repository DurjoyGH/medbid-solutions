// pages/subscribe/confirm.js — reached from the confirmation email. The reader
// presses a button, so a mail scanner opening the link subscribes nobody.
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Layout from '@/components/layout/Layout';

export default function ConfirmSubscriptionPage() {
  const { query, isReady } = useRouter();
  // The link is only read in the browser: its first render must match the server's.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ready = mounted && isReady;
  const [state, setState] = useState({ status: 'idle', error: '' });
  const isInvalid = ready && !(query.s && query.t);

  const confirm = async () => {
    setState({ status: 'saving', error: '' });
    try {
      await axios.post('/api/newsletter/confirm', { s: query.s, t: query.t });
      setState({ status: 'done', error: '' });
    } catch (err) {
      setState({ status: 'idle', error: err.response?.data?.error || 'Could not confirm right now. Please try again.' });
    }
  };

  const done = state.status === 'done';
  let message = 'Get emails about new arrivals and offers from MedBid Solutions. You can unsubscribe at any time.';
  if (isInvalid) message = 'This link is not complete. Open it again from your email, or subscribe at the bottom of any page.';
  if (done) message = 'We will email you about new arrivals and offers. Every email has a link to unsubscribe.';

  return (
    <>
      <Head>
        <title>Confirm subscription | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
        {/* The address holds a signed token: keep it out of outgoing referrers. */}
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Layout>
        <section className="container-page py-16 sm:py-24">
          <div className="card mx-auto max-w-md p-6 text-center sm:p-8" aria-live="polite">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">{done ? 'You are subscribed' : 'Confirm your subscription'}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{message}</p>
            {state.error ? <p className="field-error mt-3" role="alert">{state.error}</p> : null}
            <div className="mt-6 flex flex-col gap-2.5">
              {!done && !isInvalid ? (
                <button type="button" onClick={confirm} disabled={!ready || state.status === 'saving'} className="btn btn-signal btn-block">
                  {state.status === 'saving' ? 'Confirming…' : 'Confirm subscription'}
                </button>
              ) : null}
              <Link href="/" className="btn btn-outline btn-block">
                Back to the store
              </Link>
            </div>
          </div>
        </section>
      </Layout>
    </>
  );
}
