// lib/media/avatar.js — which profile pictures the shop will show to others. A customer's
// picture appears on their reviews, so it may only come from our own image library or from
// the Google / Facebook account they signed in with, never from any link they care to send.
import { isOwnImage } from '@/lib/media/ownImage';

export const PROVIDER_PICTURE = /^https:\/\/(lh\d\.googleusercontent\.com|platform-lookaside\.fbsbx\.com|graph\.facebook\.com)\//;

export const isShowableAvatar = (url) => typeof url === 'string' && url.length <= 600 && (PROVIDER_PICTURE.test(url) || isOwnImage(url));
