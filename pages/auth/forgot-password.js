// pages/auth/forgot-password.js
import Head from 'next/head';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { toast } from 'sonner';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import AuthLayout from '@/components/auth/AuthLayout';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthInput from '@/components/auth/AuthInput';
import AuthButton from '@/components/auth/AuthButton';
import { OTP_LENGTH } from '@/constants/auth';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || data.error || 'Could not send the code. Please try again.');
        return;
      }

      toast.success(data.message || 'A reset code has been sent to your email.');
      router.push(`/auth/reset-password?email=${encodeURIComponent(email)}`);
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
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
        title="Forgot Password"
        subtitle={`Enter the email associated with your account and we'll send you a ${OTP_LENGTH}-digit code to reset your password.`}
      />

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <AuthInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
        />

        <AuthButton loading={isSubmitting}>Send Reset Code</AuthButton>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-ink/65">
          <p>
            Remembered your password?{' '}
            <Link href="/auth/login" className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-ochre">
              Sign In
            </Link>
          </p>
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
