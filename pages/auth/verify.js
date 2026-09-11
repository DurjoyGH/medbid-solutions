import Head from 'next/head';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import { signIn } from 'next-auth/react';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import AuthLayout from '@/components/auth/AuthLayout';
import AuthHeader from '@/components/auth/AuthHeader';
import AuthInput from '@/components/auth/AuthInput';
import AuthButton from '@/components/auth/AuthButton';
import { authContent } from '@/data/auth/authContent';

export default function VerifyPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  useEffect(() => {
    if (router.query.email) {
      setEmail(router.query.email);
    }
  }, [router.query.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !code) return toast.error('Email and code are required.');

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Email verified successfully! Logging you in...');
        
        const loginRes = await signIn('credentials', {
          redirect: false,
          email,
          autoLoginToken: data.autoLoginToken
        });

        if (loginRes?.error) {
          toast.error("Auto-login failed. Please sign in manually.");
          router.push('/auth/login');
        } else {
          router.push('/account');
        }
      } else {
        toast.error(data.message || 'Invalid or expired code.');
      }
    } catch (err) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email) return toast.error('Email is required.');
    
    setIsResending(true);
    try {
      const res = await fetch('/api/auth/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || 'Verification code resent successfully.');
        setResendTimer(60);
      } else {
        toast.error(data.message || 'Failed to resend code.');
      }
    } catch (err) {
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
      <AuthHeader eyebrow="Verification" title="Verify Email" subtitle="Enter the 4-digit code sent to your email to verify your account." />
      
      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <AuthInput
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          required
          readOnly={!!router.query.email}
          className={router.query.email ? "opacity-70 cursor-not-allowed" : ""}
        />

        <AuthInput
          label="4-Digit Code"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="e.g. 1234"
          maxLength={4}
          required
        />

        <AuthButton loading={isSubmitting}>Verify Email</AuthButton>

        <div className="mt-6 flex flex-col items-center gap-3 text-[10px] tracking-wide text-black/70 sm:text-xs sm:tracking-wider">
          <p>Didn't receive the code?</p>
          <button
            type="button"
            disabled={resendTimer > 0 || isResending}
            onClick={handleResend}
            className={`font-bold transition ${
              resendTimer > 0 || isResending
                ? 'cursor-not-allowed opacity-50'
                : 'text-black hover:text-[#B58900]'
            }`}
          >
            {isResending 
              ? 'Sending...' 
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
    return {
      redirect: {
        destination: session.user?.accountType === 'admin' ? '/admin' : '/account',
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}