// utils/lines.js — product text typed by admins, one item per line.

// An emoji (with its skin tone or joined parts), a flag, or a symbol typed as a
// bullet such as ✓ • → ★. "- " and "* " count only when a space follows.
const MARKER = /^\s*((?:\p{Regional_Indicator}{2}|[0-9#*]️?⃣|[✓✔✗✘☑✅•●○◦▪▫■□▸▹►‣→➔➤➜★☆◆◇]️?|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})*(?:‍\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})*)*)|[-*–—](?=\s))\s*/u;
const NOT_A_MARKER = /^[©®™]/;
const PLAIN_BULLET = /^[-*–—•●○◦▪▫■□▸▹►‣]️?$/;

/** { marker, text }: the line's own bullet (or '') and the rest of it. */
export function splitMarker(line) {
  const value = String(line ?? '').trim();
  const found = value.match(MARKER);
  if (!found || NOT_A_MARKER.test(found[1])) return { marker: '', text: value };
  // A typed "-" or "•" is shown as the standard dot.
  return { marker: PLAIN_BULLET.test(found[1]) ? '' : found[1], text: value.slice(found[0].length), typed: true };
}

/** Joins lines into one paragraph, closing each sentence that was left open. */
export function toParagraph(value) {
  const lines = (Array.isArray(value) ? value : String(value ?? '').split('\n')).map((line) => String(line).trim()).filter(Boolean);
  return lines.map((line, i) => (i < lines.length - 1 && !/[.!?:;,।…]$/.test(line) ? `${line}.` : line)).join(' ');
}
