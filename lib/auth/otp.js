// lib/auth/otp.js — the emailed codes for verifying an account and resetting a password.
import crypto from 'crypto';
import { OTP_LENGTH } from '@/constants/auth';

export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes, per FR-002
export const OTP_MAX_ATTEMPTS = 5;

export function generateOtp() {
  return crypto.randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, '0');
}

export function otpExpiry() {
  return new Date(Date.now() + OTP_EXPIRY_MS);
}

// A new code always starts with a fresh number of attempts. The caller saves.
export function setVerificationCode(user) {
  user.verificationCode = generateOtp();
  user.verificationCodeExpiresAt = otpExpiry();
  user.verificationAttempts = 0;
  return user.verificationCode;
}

export function setResetCode(user) {
  user.resetToken = generateOtp();
  user.resetTokenExpiry = otpExpiry();
  user.resetAttempts = 0;
  return user.resetToken;
}

/**
 * Uses up one attempt at the current code, before it is compared, so that guesses
 * sent at the same moment cannot get more tries. False when none are left.
 */
export async function claimCodeAttempt(User, userId, field) {
  const result = await User.updateOne({ _id: userId, [field]: { $not: { $gte: OTP_MAX_ATTEMPTS } } }, { $inc: { [field]: 1 } });
  return result.modifiedCount === 1;
}
