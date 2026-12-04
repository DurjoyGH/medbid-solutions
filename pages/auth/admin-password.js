// pages/auth/admin-password.js — reached from the emailed "set your password" link.
import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import AuthLayout from '@/components/auth/AuthLayout';
import AuthHeader from '@/components/auth/AuthHeader';
import PasswordInput from '@/components/auth/PasswordInput';
import AuthButton from '@/components/auth/AuthButton';
import { ADMIN_PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';

export default function AdminPasswordPage() {
  const { query, isReady: routerReady } = useRouter();
  // The link is read only after the page has started in the browser, so the first render matches
  // the page the server sent (which cannot see the link) and React does not report a mismatch.
  const [isReady, setIsReady] = useState(false);
  useEffect(() => setIsReady(routerReady), [routerReady]);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle | saving | done

  const hasLink = Boolean(query.id && query.token);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < ADMIN_PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(password)) {
      return setError(`Use at least ${ADMIN_PASSWORD_MIN_LENGTH} characters, including a letter and a number.`);
    }
    if (password !== confirm) return setError('Passwords do not match.');

    setError('');
    setStatus('saving');
    try {
      await axios.post('/api/auth/admin-password', { id: query.id, token: query.token, password });
      setStatus('done');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the password. Please try again.');
      setStatus('idle');
    }
  };

  return (
    <>
      <Head>
        <title>Set Admin Password | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
        {/* The address holds a secret token: keep it out of outgoing referrers. */}
        <meta name="referrer" content="no-referrer" />
      </Head>
      <AuthLayout>
        <AuthHeader
          title={status === 'done' ? 'Password saved' : 'Set your password'}
          subtitle={status === 'done' ? 'You can now sign in to the admin panel.' : 'Choose a password for your admin account.'}
        />

        {status === 'done' ? (
          <Link href="/auth/login" className="btn btn-primary btn-block mt-10 h-14 rounded-[10px] text-[18px] font-bold">Go to sign in</Link>
        ) : isReady && !hasLink ? (
          <p className="mt-8 text-base text-ink/70" role="alert">This link is incomplete. Open it again from your email, or ask for a new one.</p>
        ) : (
          <form onSubmit={submit} className="mt-10 space-y-[22px]" noValidate>
            <PasswordInput label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <PasswordInput label="Confirm password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            {error && <p className="field-error" role="alert">{error}</p>}
            <AuthButton type="submit" loading={status === 'saving'} disabled={!isReady || !hasLink}>
              {status === 'saving' ? 'Saving…' : 'Save password'}
            </AuthButton>
          </form>
        )}
      </AuthLayout>
    </>
  );
}
