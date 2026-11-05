import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import AccountLayout from '@/components/account/AccountLayout';
import PasswordInput from '@/components/auth/PasswordInput';
import NotificationSettings from '@/components/account/NotificationSettings';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN } from '@/constants/auth';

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

  return (
    <>
    <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AccountLayout>
      <div className="space-y-8">
        <div className="border-b border-[#272930]/20 pb-5">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">Settings</h1>
        </div>

        <section className="border border-[#272930]/25 p-6 md:p-8">
          <h2 className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#272930]">Account Information</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
            {[
              { label: 'Name', value: profile?.name || '' },
              { label: 'Email', value: profile?.email || '' },
              { label: 'Phone', value: profile?.phone || 'Not provided' },
              { label: 'Member Since', value: profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '' },
              { label: 'Status', value: 'Active' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/50">{label}</p>
                <p className={`mt-1 text-sm ${label === 'Status' ? 'font-bold text-[#2E6B34]' : 'text-black'}`}>
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-[#272930]/25 p-6 md:p-8">
          <h2 className="mb-5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#272930]">Change Password</h2>
          <div className="max-w-md space-y-5">
            <PasswordInput
              label="Current Password"
              value={pwForm.current}
              onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
            />
            <PasswordInput
              label="New Password"
              value={pwForm.next}
              onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
            />
            <PasswordInput
              label="Confirm New Password"
              value={pwForm.confirm}
              onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
            />
            <button
              type="button"
              onClick={handleChangePassword}
              disabled={isChangingPw}
              className={`bg-[#272930] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-[#FFD400] hover:text-[#272930] ${isChangingPw ? 'opacity-50' : ''}`}
            >
              {isChangingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </section>

        <NotificationSettings profile={profile} />
      </div>
    </AccountLayout>
    </>
  );
}