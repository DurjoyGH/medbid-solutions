import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/router';
import { toast } from 'sonner';
import { signIn, getSession } from 'next-auth/react';

export default function useAuthForm({ defaultValues, successMessage, redirectTo } = {}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({ 
    defaultValues,
    mode: 'onChange',
  });

  // Helper for invalid form submission (errors now rendered inline)
  const onInvalid = (errors) => {
    // We intentionally do not show toasts for inline validation anymore
    // per user request. Errors are handled below the inputs.
  };

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  const handleLoginSubmit = () =>
    form.handleSubmit(
      async ({ email, password }) => {
        setIsSubmitting(true);
        try {
          const res = await signIn('credentials', {
            redirect: false,
            email,
            password,
          });

          if (res?.error) {
            if (res.error === 'unverified') {
              toast.error('Please verify your email address to sign in.');
              router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
              return;
            }
            const friendlyError = res.error === 'Incorrect password.'
              ? 'Incorrect password.'
              : res.error.includes('CredentialsSignin') || res.error.includes('Invalid')
              ? 'Invalid email or password.'
              : res.error.includes('No account') || res.error.startsWith('Too many') ? res.error : 'Unable to sign in. Please try again later.';
            toast.error(friendlyError);
            return;
          }

          if (successMessage) toast.success(successMessage);
          
          const sessionData = await getSession();
          if (sessionData?.user?.role === 'admin') {
            router.push('/admin');
          } else {
            router.push(redirectTo || '/account');
          }
        } catch (error) {
          toast.error('A connection error occurred. Please try again.');
        } finally {
          setIsSubmitting(false);
        }
      },
      onInvalid
    );

  // ── SIGNUP ─────────────────────────────────────────────────────────────────
  const handleSignupSubmit = () =>
    form.handleSubmit(
      async ({ fullName, email, phone, password }) => {
        setIsSubmitting(true);
        try {
          const res = await fetch('/api/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: fullName, email, phone: `+880${phone}`, password }),
          });

          const data = await res.json();

          if (!res.ok) {
            toast.error(data.message || 'An account with this email already exists.');
            return;
          }

          const loginRes = await signIn('credentials', {
            redirect: false,
            email,
            password,
          });

          if (loginRes?.error === 'unverified') {
            toast.success('Account created! Please check your email for the verification code.');
            router.push(`/auth/verify?email=${encodeURIComponent(email)}`);
            return;
          }

          if (loginRes?.error) {
            toast.error('Account created successfully, but auto-login failed. Please sign in manually.');
            router.push('/auth/login');
            return;
          }

          if (successMessage) toast.success(successMessage);
          if (redirectTo) router.push(redirectTo);
        } catch (error) {
          toast.error('A connection error occurred. Please try again.');
        } finally {
          setIsSubmitting(false);
        }
      },
      onInvalid
    );

  // ── GENERIC ─────────────────────────────────────────────────────────────────
  const handleAuthSubmit = (onValid) =>
    form.handleSubmit(
      async (values) => {
        setIsSubmitting(true);
        try {
          await onValid(values);
          if (successMessage) toast.success(successMessage);
          if (redirectTo) router.push(redirectTo);
        } catch (error) {
          toast.error('An unexpected error occurred. Please try again.');
        } finally {
          setIsSubmitting(false);
        }
      },
      onInvalid
    );

  return { ...form, isSubmitting, handleAuthSubmit, handleLoginSubmit, handleSignupSubmit };
}