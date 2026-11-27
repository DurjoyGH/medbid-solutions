// lib/email/config.js — addresses and links used in outgoing email.
import { brand } from '@/constants/brand';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || 'https://medbidsolutions.com').replace(/\/+$/, '');

export const siteLink = (path = '') => `${SITE_URL}${path}`;

/** Must be an address the SMTP account is allowed to send as, or mail fails SPF/DKIM checks. */
export const FROM_ADDRESS = process.env.EMAIL_FROM || process.env.EMAIL_USER;

export const REPLY_TO = process.env.EMAIL_REPLY_TO || FROM_ADDRESS;

export const BRAND_NAME = brand.fullName;
export const BRAND_ADDRESS = brand.address;
