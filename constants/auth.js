// constants/auth.js
export const AUTH_ROUTES = {
  login: '/auth/login',
  signup: '/auth/signup',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  home: '/',
};

export const DEFAULT_COUNTRY_CODE = '+880';

export const OTP_LENGTH = 6; // digits in an emailed code

export const PASSWORD_MIN_LENGTH = 8;
export const ADMIN_PASSWORD_MIN_LENGTH = 10;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PHONE_PATTERN = /^1[3-9]\d{8}$/;

// NFR-011: passwords must mix character classes, not just meet a minimum
// length — require at least one letter and one number.
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;
