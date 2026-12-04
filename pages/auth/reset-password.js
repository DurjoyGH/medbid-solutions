// pages/auth/reset-password.js
import { KeyRound, Mail } from 'lucide-react';
import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import AuthLayout from '@/components/auth/AuthLayout';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthInput from '@/components/auth/AuthInput';
import PasswordInput from '@/components/auth/PasswordInput';
import AuthButton from '@/components/auth/AuthButton';
import { PASSWORD_MIN_LENGTH, PASSWORD_PATTERN, OTP_LENGTH } from '@/constants/auth';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  useEffect(() => {
    if (router.query.email) setEmail(router.query.email);
  }, [router.query.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !code) {
      toast.error('Email and reset code are required.');
      return;
    }
    if (password.length < PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(password)) {
      toast.error(`Password must be at least ${PASSWORD_MIN_LENGTH} characters and include a letter and a number.`);
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword: password }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Password updated successfully.');
        router.push('/auth/login');
      } else {
        toast.error(data.message || 'Invalid or expired code.');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error('Email is required.');
      return;
    }

    setIsResending(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || data.error || 'Failed to send a new code.');
        return;
      }
      toast.success(data.message || 'A new code has been sent.');
      setResendTimer(60);
    } catch (error) {
      toast.error('An error occurred while resending the code.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <>
    <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AuthLayout>
      <AuthHeader
        eyebrow="Account Recovery"
        title="Reset Password"
        subtitle={`Enter the ${OTP_LENGTH}-digit code we sent to your email, then choose a new password.`}
      />

      <form onSubmit={handleSubmit} className="mt-6 space-y-[16px]">
        <AuthInput
          label="Email"
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
          readOnly={!!router.query.email}
          className={router.query.email ? "!bg-mist cursor-not-allowed text-ink/70" : ""}
        />

        <AuthInput
          label={`${OTP_LENGTH}-Digit Code`}
          icon={KeyRound}
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g. 123456"
          inputMode="numeric"
          autoComplete="one-time-code"
          className="tabular tracking-[0.5em] text-lg font-semibold"
          maxLength={OTP_LENGTH}
          required
        />

        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
        <PasswordInput
          label="New Password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <PasswordInput
          label="Confirm New Password"
          placeholder="Type it again"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        </div>

        <AuthButton loading={isSubmitting}>Reset Password</AuthButton>

        <div className="!mt-5 flex flex-col items-center gap-0.5 text-[15px] text-ink/70">
          <p>Didn&apos;t receive the code?</p>
          <button
            type="button"
            disabled={resendTimer > 0 || isResending}
            onClick={handleResend}
            className={`min-h-10 rounded-md px-2 font-bold underline decoration-signal decoration-[3px] underline-offset-[7px] transition-colors ${
              resendTimer > 0 || isResending
                ? 'cursor-not-allowed opacity-50'
                : 'text-ink hover:text-ochre'
            }`}
          >
            {isResending
              ? 'Sending…'
              : resendTimer > 0
                ? `Resend available in ${resendTimer}s`
                : 'Resend Code'}
          </button>
        </div>
      </form>
    </AuthLayout>
    </>
  );
}

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  if (session) {
    return { redirect: { destination: session.user?.accountType === 'admin' ? '/admin' : '/account', permanent: false } };
  }
  return { props: {} };
}
