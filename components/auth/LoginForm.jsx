// components/auth/LoginForm.jsx
import Link from 'next/link';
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

  const {
    register,
    handleLoginSubmit,
    isSubmitting,
    formState: { errors },
  } = useAuthForm({
    successMessage: 'Welcome back to MedBid Solutions.',
    redirectTo: '/account',
  });

  const onSubmit = handleLoginSubmit();

  return (
    <form onSubmit={onSubmit} className="mt-10 space-y-5">
      <AuthInput
        label="Email"
        type="email"
        placeholder="Enter your email address"
        error={errors.email?.message}
        {...register('email', {
          required: 'Email is required',
          pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' },
        })}
      />

      <PasswordInput
        label="Password"
        placeholder="Enter your password"
        error={errors.password?.message}
        {...register('password', { required: 'Password is required' })}
      />

      <div className="flex justify-end">
        <Link
          href="/auth/forgot-password"
          className="text-[11px] uppercase tracking-[0.2em] text-black/60 transition hover:text-black"
        >
          Forgot Password?
        </Link>
      </div>

      <AuthButton loading={isSubmitting}>{content.submitLabel}</AuthButton>

      <AuthDivider />
      <SocialLoginButtons />

      <div className="mt-6 flex items-center justify-center gap-2 text-[10px] tracking-wide text-black/70 sm:text-xs sm:tracking-wider">
        <p>
          {content.switchPrompt}{' '}
          <Link href={content.switchHref} className="text-black font-bold transition hover:text-[#B58900]">
            {content.switchLabel}
          </Link>
        </p>
      </div>
    </form>
  );
}