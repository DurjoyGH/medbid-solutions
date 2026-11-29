// components/auth/LoginForm.jsx
import Link from 'next/link';
import { useRouter } from 'next/router';
import { safeReturnPath } from '@/utils/returnPath';
import AuthInput from './AuthInput';
import PasswordInput from './PasswordInput';
import AuthButton from './AuthButton';
import AuthDivider from './AuthDivider';
import SocialLoginButtons from './SocialLoginButtons';
import useAuthForm from '@/hooks/useAuthForm';
import { authContent } from '@/data/auth/authContent';
import { AUTH_ROUTES, EMAIL_PATTERN } from '@/constants/auth';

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
    <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
      <AuthInput
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email', {
          required: 'Email is required',
          pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' },
        })}
      />

      <PasswordInput
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password', { required: 'Password is required' })}
      />

      <div className="flex justify-end">
        <Link
          href="/auth/forgot-password"
          className="rounded-sm text-sm font-medium text-ink/65 underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          Forgot Password?
        </Link>
      </div>

      <AuthButton loading={isSubmitting}>{content.submitLabel}</AuthButton>

      <AuthDivider />
      <SocialLoginButtons returnTo={returnTo} />

      <div className="mt-6 flex items-center justify-center text-sm text-ink/65">
        <p>
          {content.switchPrompt}{' '}
          <Link href={content.switchHref} className="font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-ochre">
            {content.switchLabel}
          </Link>
        </p>
      </div>
    </form>
  );
}