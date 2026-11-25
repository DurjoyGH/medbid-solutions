import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import AccountLayout from '@/components/account/AccountLayout';
import PasswordInput from '@/components/auth/PasswordInput';
import NotificationSettings from '@/components/account/NotificationSettings';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/utils/format';

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const [profile, setProfile] = useState(null);

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [isChangingPw, setIsChangingPw] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/login';
      return;
    }
    if (session) {
      axios.get('/api/users/profile').then(res => setProfile(res.data));
    }
  }, [session, status]);

  const handleChangePassword = async () => {
    if (!pwForm.current) { toast.error('Enter your current password.'); return; }
    if (pwForm.next.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(pwForm.next)) {
      toast.error(`New password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.`);
      return;
    }
    if (pwForm.next !== pwForm.confirm) { toast.error('Passwords do not match.'); return; }

    setIsChangingPw(true);
    try {
      await axios.put('/api/users/password', {
        currentPassword: pwForm.current,
        newPassword: pwForm.next,
      });
      toast.success('Password changed successfully.');
      setPwForm({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setIsChangingPw(false);
    }
  };

  const info = [
    { label: 'Name', value: profile?.name || '' },
    { label: 'Email', value: profile?.email || '' },
    { label: 'Phone', value: profile?.phone || 'Not provided' },
    { label: 'Member Since', value: profile?.createdAt ? formatDate(profile.createdAt) : '' },
    { label: 'Status', value: 'Active' },
  ];

  return (
    <>
      <Head>
        <title>Settings | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader title="Settings" description="Manage your password and notification preferences." />
        <div className="space-y-5">
          <section aria-labelledby="info-heading" className="card p-5 sm:p-7">
            <h2 id="info-heading" className="mb-5 font-display text-lg font-extrabold tracking-tight">
              Account Information
            </h2>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 md:grid-cols-3">
              {info.map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <dt className="text-[13px] text-ink/55">{label}</dt>
                  <dd className={`mt-1 break-words text-[15px] font-medium ${label === 'Status' ? 'text-success' : 'text-ink'}`}>
                    {profile ? value : <Skeleton className="mt-1 h-4 w-32" />}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="pw-heading" className="card p-5 sm:p-7">
            <h2 id="pw-heading" className="font-display text-lg font-extrabold tracking-tight">
              Change Password
            </h2>
            <p className="mt-1 text-sm text-ink/55">At least {PASSWORD_MIN_LENGTH} characters, including a letter and a number.</p>
            <form
              className="mt-5 max-w-md space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                handleChangePassword();
              }}
            >
              <input type="text" name="username" autoComplete="username" value={profile?.email || ''} readOnly hidden />
              <PasswordInput label="Current Password" autoComplete="current-password" value={pwForm.current} onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })} />
              <PasswordInput label="New Password" autoComplete="new-password" value={pwForm.next} onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })} />
              <PasswordInput label="Confirm New Password" autoComplete="new-password" value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} />
              <button type="submit" disabled={isChangingPw} aria-busy={isChangingPw || undefined} className="btn btn-primary">
                {isChangingPw ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          </section>

          <NotificationSettings profile={profile} />
        </div>
      </AccountLayout>
    </>
  );
}
