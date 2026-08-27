const POPULAR_DOMAINS = [
  "gmail.com", "outlook.com", "hotmail.com", "live.com", "msn.com",
  "yahoo.com", "icloud.com", "proton.me", "protonmail.com", "aol.com",
  "qq.com", "163.com", "126.com", "naver.com", "daum.net"
];

// Simple Levenshtein distance to find typos
function levenshteinDistance(s, t) {
  if (!s.length) return t.length;
  if (!t.length) return s.length;
  const arr = [];
  for (let i = 0; i <= t.length; i++) {
    arr[i] = [i];
    for (let j = 1; j <= s.length; j++) {
      arr[i][j] =
        i === 0
          ? j
          : Math.min(
              arr[i - 1][j] + 1,
              arr[i][j - 1] + 1,
              arr[i - 1][j - 1] + (s[j - 1] === t[i - 1] ? 0 : 1)
            );
    }
  }
  return arr[t.length][s.length];
}

/**
 * Checks an email address for common domain typos.
 * Returns a suggested correction if a typo is detected, otherwise null.
 */
export function suggestEmailCorrection(email) {
  if (!email || !email.includes('@')) return null;
  
  const parts = email.split('@');
  if (parts.length !== 2) return null;
  
  const localPart = parts[0];
  const domain = parts[1].toLowerCase();
  
  // If exact match, it's perfectly valid
  if (POPULAR_DOMAINS.includes(domain)) return null;

  // Find the closest domain
  let closestDomain = null;
  let minDistance = 3; // Max allowed typo distance (e.g. 2 character changes max)

  for (const popular of POPULAR_DOMAINS) {
    const distance = levenshteinDistance(domain, popular);
    // If distance is 1 or 2, it's highly likely a typo
    // We restrict to <= 2 to avoid false positives on valid custom domains
    if (distance > 0 && distance <= 2) {
      closestDomain = popular;
      minDistance = distance;
    }
  }

  if (closestDomain) {
    return `${localPart}@${closestDomain}`;
  }

  return null;
}
