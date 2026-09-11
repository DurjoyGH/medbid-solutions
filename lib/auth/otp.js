// lib/auth/otp.js

export const OTP_LENGTH = 4;
export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes, per FR-002

export function generateOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function otpExpiry() {
  return new Date(Date.now() + OTP_EXPIRY_MS);
}
