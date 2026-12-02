// utils/actionError.js — the message to show when a shopper's action fails: the
// reason the server gave (e.g. "Only 2 left in stock."), else our own words.
import { STAFF_SHOPPING_MESSAGE } from '@/constants/auth';

/** Thrown before a request is even made, for an account that may not shop. */
export class StaffAccountError extends Error {
  constructor() {
    super(STAFF_SHOPPING_MESSAGE);
    this.name = 'StaffAccountError';
  }
}

export const actionError = (err, fallback) => (err instanceof StaffAccountError ? err.message : err?.response?.data?.error || err?.response?.data?.message || fallback);
