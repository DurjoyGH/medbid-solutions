// components/auth/SignupForm.jsx
import Link from 'next/link';
import AuthInput from './AuthInput';
import PasswordInput from './PasswordInput';
import AuthButton from './AuthButton';
import AuthDivider from './AuthDivider';
import SocialLoginButtons from './SocialLoginButtons';
import useAuthForm from '@/hooks/useAuthForm';
import { authContent } from '@/data/auth/authContent';
import {
  AUTH_ROUTES,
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
    <form onSubmit={onSubmit} className="mt-10 space-y-5">
      <AuthInput
        label="Full Name"
        placeholder="Enter your full name"
        error={errors.fullName?.message}
        {...register('fullName', { required: 'Full name is required' })}
      />

      <AuthInput
        label="Email"
        type="email"
        placeholder="Enter your email address"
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
        error={errors.phone?.message}
        {...register('phone', {
          required: 'Invalid Phone Number',
          pattern: { value: PHONE_PATTERN, message: 'Invalid Phone Number' },
        })}
      />

      <PasswordInput
        label="Password"
        placeholder="Create a password"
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
        placeholder="Re-enter your password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword', {
          required: 'Please confirm your password',
          validate: (value) => value === watch('password') || 'Passwords do not match',
        })}
      />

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