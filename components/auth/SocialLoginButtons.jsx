// components/auth/SocialLoginButtons.jsx
import { signIn } from 'next-auth/react';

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
export default function SocialLoginButtons() {
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => signIn('google', { callbackUrl: '/account' })}
        className="flex w-full items-center justify-center gap-3 border border-[#272930]/25 bg-white py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#272930] transition hover:bg-[#272930] hover:text-white"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.43 3.58v2.98h3.93c2.3-2.12 3.52-5.24 3.52-8.8z"/>
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.93l-3.93-2.98c-1.09.73-2.48 1.16-4 1.16-3.08 0-5.69-2.08-6.62-4.87H1.32v3.06C3.29 21.3 7.31 24 12 24z"/>
          <path fill="#FBBC05" d="M5.38 14.38c-.24-.73-.38-1.51-.38-2.38s.14-1.65.38-2.38V6.56H1.32C.48 8.24 0 10.06 0 12s.48 3.76 1.32 5.44l4.06-3.06z"/>
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.19 15.24 0 12 0 7.31 0 3.29 2.7 1.32 6.56l4.06 3.06C6.31 6.83 8.92 4.75 12 4.75z"/>
        </svg>
        Continue with Google
      </button>

      {/* Facebook login button disabled for now */}
      {/*
      <button
        type="button"
        onClick={() => signIn('facebook', { callbackUrl: '/account' })}
        className="flex w-full items-center justify-center gap-3 border border-[#272930]/25 bg-white py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-[#272930] transition hover:bg-[#272930] hover:text-white"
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
