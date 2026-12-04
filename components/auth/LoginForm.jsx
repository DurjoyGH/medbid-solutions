// components/auth/LoginForm.jsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Mail } from 'lucide-react';
import { safeReturnPath } from '@/utils/returnPath';
import AuthInput from './AuthInput';
import PasswordInput from './PasswordInput';
import AuthButton from './AuthButton';
import AuthDivider from './AuthDivider';
import SocialLoginButtons from './SocialLoginButtons';
import useAuthForm from '@/hooks/useAuthForm';
import { authContent } from '@/data/auth/authContent';
import { EMAIL_PATTERN } from '@/constants/auth';

export default function LoginForm() {
  const content = authContent.login;
  const returnTo = safeReturnPath(useRouter().query.returnTo) || '/account';

  const {
    register,
    handleLoginSubmit,
    isSubmitting,
    formState: { errors },
  } = useAuthForm({
    successMessage: 'Welcome back to MedBid Solutions.',
    redirectTo: returnTo,
  });

  const onSubmit = handleLoginSubmit();

  return (
    <div className="mt-[46px]">
      {/* Google first, as the quickest way in; then the email form. */}
      <SocialLoginButtons returnTo={returnTo} />
      <AuthDivider />

      <form onSubmit={onSubmit} noValidate className="space-y-[25px]">
        <AuthInput
          label="Email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' },
          })}
        />

        <div>
          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />
          <div className="mt-[21px] flex justify-end">
            <Link href="/auth/forgot-password" className="rounded-sm text-base font-bold text-ink/60 underline-offset-4 transition-colors hover:text-ink hover:underline">
              Forgot Password?
            </Link>
          </div>
        </div>

        <AuthButton loading={isSubmitting}>{content.submitLabel}</AuthButton>
      </form>

      <p className="mt-[38px] text-center text-[17px] text-ink/70">
        {content.switchPrompt}{' '}
        <Link href={content.switchHref} className="font-bold text-ink underline decoration-signal decoration-[3px] underline-offset-[7px] hover:text-ochre">
          {content.switchLabel}
        </Link>
      </p>
    </div>
  );
}
