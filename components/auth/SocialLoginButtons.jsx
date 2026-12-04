// components/auth/SocialLoginButtons.jsx
import { signIn } from 'next-auth/react';
import GoogleIcon from './GoogleIcon';
import Sparks from './Sparks';

// NOTE (FR-001): These call the real NextAuth signIn() flow. They work once
// GOOGLE_CLIENT_ID/SECRET and FACEBOOK_CLIENT_ID/SECRET are set in the
// environment and picked up in pages/api/auth/[...nextauth].js (already
// wired there) — this is real integration code, just inactive until
// credentials are configured, not a placeholder.
//
// Phone/SMS OTP login (also listed in FR-001) is intentionally NOT included
// here — this codebase has no SMS gateway (only email via Nodemailer), so a
// "phone login" button would have nowhere to send an OTP. Flagging as a
// Step 3 (Backend) infrastructure gap rather than building a non-functional
// button.
export default function SocialLoginButtons({ returnTo = '/account' }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <button
          type="button"
          onClick={() => signIn('google', { callbackUrl: returnTo })}
          className="flex h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-ink/15 bg-white text-base font-bold text-ink shadow-[0_6px_18px_-8px_rgb(39_41_48/0.28)] transition-[border-color,box-shadow] hover:border-ink/40 hover:shadow-[0_10px_24px_-10px_rgb(39_41_48/0.35)]"
        >
          <GoogleIcon size={22} />
          Continue with Google
        </button>
        {/* The corner of the button (12px round) meets the sparks' anchor point. */}
        <Sparks className="pointer-events-none absolute -right-4 -top-6 h-10 w-[52px]" />
      </div>

      {/* Facebook login button disabled for now */}
      {/*
      <button
        type="button"
        onClick={() => signIn('facebook', { callbackUrl: '/account' })}
        className="btn btn-outline btn-lg btn-block"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
          <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.25h3.32l-.53 3.49h-2.79V24C19.61 23.09 24 18.1 24 12.07z"/>
        </svg>
        Continue with Facebook
      </button>
      */}
    </div>
  );
}
