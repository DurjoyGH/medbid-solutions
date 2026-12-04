// components/auth/SignupForm.jsx
import Link from 'next/link';
import { Mail, UserRound } from 'lucide-react';
import AuthInput from './AuthInput';
import PasswordInput from './PasswordInput';
import AuthButton from './AuthButton';
import AuthDivider from './AuthDivider';
import SocialLoginButtons from './SocialLoginButtons';
import useAuthForm from '@/hooks/useAuthForm';
import { authContent } from '@/data/auth/authContent';
import {
  DEFAULT_COUNTRY_CODE,
  EMAIL_PATTERN,
  PHONE_PATTERN,
  PASSWORD_MIN_LENGTH,
  PASSWORD_PATTERN,
} from '@/constants/auth';
import { suggestEmailCorrection } from '@/utils/emailChecker';

export default function SignupForm() {
  const content = authContent.signup;

  const {
    register,
    handleSignupSubmit,
    watch,
    isSubmitting,
    formState: { errors },
  } = useAuthForm({
    successMessage: 'Your MedBid Solutions account has been created.',
    redirectTo: '/account',
  });

  const onSubmit = handleSignupSubmit();

  return (
    <div className="mt-6">
      {/* The same order as Sign In: Google first, then the form. */}
      <SocialLoginButtons />
      <AuthDivider />

    <form onSubmit={onSubmit} noValidate className="space-y-[16px]">
      <AuthInput
        label="Full Name"
        icon={UserRound}
        placeholder="Enter your full name"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register('fullName', { required: 'Full name is required' })}
      />

      {/* Two to a row from "sm" up, so the form stays short. */}
      <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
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
          validate: (value) => {
            const suggestion = suggestEmailCorrection(value);
            if (suggestion) {
              return `Typo detected. Did you mean ${suggestion}?`;
            }
            return true;
          }
        })}
      />

      <AuthInput
        label="Phone Number"
        type="tel"
        prefix={DEFAULT_COUNTRY_CODE}
        placeholder="1XX XXX XXXX"
        autoComplete="tel-national"
        inputMode="tel"
        error={errors.phone?.message}
        {...register('phone', {
          required: 'Invalid Phone Number',
          pattern: { value: PHONE_PATTERN, message: 'Invalid Phone Number' },
        })}
      />

      </div>

      <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
      <PasswordInput
        label="Password"
        placeholder="New password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password', {
          required: 'Password is required',
          minLength: {
            value: PASSWORD_MIN_LENGTH,
            message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
          },
          pattern: {
            value: PASSWORD_PATTERN,
            message: 'Password must include at least one letter and one number',
          },
        })}
      />

      <PasswordInput
        label="Confirm Password"
        placeholder="Type it again"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword', {
          required: 'Please confirm your password',
          validate: (value) => value === watch('password') || 'Passwords do not match',
        })}
      />
      </div>

      <div className="pt-1">
        <AuthButton loading={isSubmitting}>{content.submitLabel}</AuthButton>
      </div>
    </form>

      <p className="mt-6 text-center text-[15px] text-ink/70">
        {content.switchPrompt}{' '}
        <Link href={content.switchHref} className="font-bold text-ink underline decoration-signal decoration-[3px] underline-offset-[7px] hover:text-ochre">
          {content.switchLabel}
        </Link>
      </p>
    </div>
  );
}