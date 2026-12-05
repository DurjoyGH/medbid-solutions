---
title: Security Audit Report
subtitle: MedBid Solutions online shop (repository "novamart")
date: 5 December 2026
version: "1.0"
revision: "b5a4c40 (main) plus the uncommitted remediation changes described in this report"
classification: Confidential: for the project's technical team
---

# 1. Executive Summary

## 1.1 Overall assessment

The application was already built with security in mind. Authentication, role-based access control, rate limiting, signed email links, output escaping and file uploads follow consistent, deliberate patterns, and most of the usual weaknesses in shops like this one were already handled. Every one of the 61 staff API routes checks the admin's permission on the server against the database on each request. No secrets were found in the repository or in any of its 137 commits.

The audit found **no Critical and no High severity vulnerabilities** in the application code. The most important findings are three **Medium** business-logic and session issues: registered customers were charged a price saved in their cart instead of the live price, guests could reuse a once-per-customer coupon, and a session stayed valid for up to 30 days after its password was changed. All three are fixed and covered by new regression tests.

| | |
|---|---|
| **Findings in total** | 20 (0 Critical, 0 High, 3 Medium, 11 Low, 6 Informational) |
| **Fixed and verified** | 11 (all 3 Medium, 7 Low, 1 Informational) |
| **Open, accepted or needing outside action** | 9 (4 Low, 5 Informational), none above Low |
| **Dependency audit** | 2 advisories before (1 High, 1 Moderate, build-time only); 0 after |
| **Regression tests** | 9 new tests: 1 of 9 pass on the original code, 9 of 9 on the fixed code |

## 1.2 Technologies and architecture

| Area | Implementation |
|---|---|
| Framework | Next.js 16.4.6, **Pages Router** (`pages/`, `pages/api/`), React 19.2 |
| Language | **JavaScript** (no TypeScript; `jsconfig.json` path aliases only) |
| Styling | Tailwind CSS 4 |
| Database | MongoDB through Mongoose 8 (34 models); multi-document transactions at checkout |
| Authentication | next-auth 4.24 with JWT sessions (encrypted). Credentials sign-in for customers and staff (separate collections), Google and Facebook sign-in for customers |
| Authorisation | Role and permission model (`Role.permissions`), checked in `lib/auth/rbac.js` and `lib/api/adminRoute.js`, plus page-level checks in `middleware.js` |
| Outside services | Cloudinary (images), SMTP (mail), Pathao courier API and webhook |
| Hosting | cPanel Node.js hosting (Phusion Passenger behind the web server); a Dockerfile also exists |

Exposed surface: 100 API routes (61 for staff, 39 public or customer), 56 pages, one middleware, one webhook and two maintenance routes protected by a shared secret.

## 1.3 Summary of remediation

Thirteen files were changed, one demo route was deleted and two files were added (a helper and a test file). The changes are small, follow the existing code style, and do not change the user interface or remove any feature. No database schema, migration or production data was touched, and nothing was deployed. All the work was done in the working tree, which was clean at the start of the audit. Nothing has been committed.

# 2. Audit Scope and Methodology

## 2.1 Components investigated

- **Authentication**: `lib/auth/*`, `pages/api/auth/*` (sign-in, sign-up, verification codes, password reset, admin invitation links), `middleware.js`.
- **Authorisation**: `lib/auth/rbac.js`, `lib/api/adminRoute.js`, `lib/api/subscriberRoute.js`, `lib/admin/access.js`. The permission check in each of the 100 API routes was listed and checked.
- **Customer APIs**: cart, checkout and orders, order tracking, coupons, addresses, profile, avatar upload, wishlist, reviews.
- **Public APIs**: products, search, settings, contact form, newsletter, unsubscribe, delivery areas, sitemap.
- **Staff APIs**: account and role management (privilege escalation), uploads, returns, reviews, bulk import, settings, content (homepage, blog, policies).
- **Integrations**: Pathao webhook and cron routes, Cloudinary, the mailer and email HTML templates.
- **Configuration**: `next.config.mjs` (security headers, image hosts), `.gitignore`, the Dockerfile, the deployment script, the names of the environment variables (never their values), git history.
- **Dependencies**: `package.json` and `package-lock.json`.

## 2.2 Tools and how they were used

| Tool | How it was used | Result |
|---|---|---|
| **Claude Security** (plugin 0.13.1) | Asked for a full repository scan. | **Could not run.** Its scan, change-scan and triage jobs all need Claude Code's Workflow tool, which was not available in this session. The plugin stops in that case and does not let other agents stand in for its verification panel. See section 2.4. |
| **Semgrep** CLI 1.185.0 (Semgrep Guardian plugin) | Local scan with rulesets `p/javascript`, `p/nextjs`, `p/react`, `p/nodejs`, `p/owasp-top-ten`, `p/secrets`, `p/xss`, `p/jwt` and `p/expressjs` (118 rules, 477 files), metrics off, before and after the fixes. The Semgrep AppSec Platform was also queried through the plugin. | 4 results before and 3 after. Each one was investigated (section 4.4). The platform holds no earlier scans of this repository. |
| **Security Guidance** (plugin 2.0.22) | Runs on its own: a pattern check after every file edit, and a model review of the git diff when Claude's turn ends or on `git commit`. | Pattern checks ran on all 27 file edits and writes: **0 warnings**. The model review of the diff runs when the work ends, so its result was not available when this report was written. |
| **Claude Code `/security-review`** | Used in place of the unavailable Claude Security scan, as an independent review of the remediation diff for newly introduced vulnerabilities. | **No findings** at confidence 8/10 or above. |
| **npm audit** (npm 11.12.1) | Run against the existing `package-lock.json`, before and after. | 2 advisories before (1 High, 1 Moderate) and 0 after. |
| **Manual review** | Code read route by route, including business logic, cross-checked with targeted greps. | The source of most findings. |
| **Regression tests** (`node:test`) | Nine HTTP-level tests that attempt each fixed attack against a running production build and a disposable local database. | Section 7. |

## 2.3 Testing environment

All dynamic testing used a **production build** (`next build` and `next start`) of the code in a separate copy of the project that contains no `.env` file. The database was a **disposable local MongoDB 8.0 replica set** (`127.0.0.1:27018`). Mail, Cloudinary, Pathao and social sign-in were switched off. The live site and the live database were **not** contacted. The test file refuses to run unless both the database and the server address are on the local machine.

## 2.4 Limitations

- **Claude Security scan not run.** The plugin needs the Workflow tool, which was not available. Coverage depends instead on the manual review, Semgrep, and the independent `/security-review` of the changes.
- **No TypeScript or ESLint.** The project is JavaScript and has no ESLint configuration or dependency. A production build was used as the compile check (section 7).
- **No unit or end-to-end test suite existed.** The new tests are integration tests at the HTTP level. The settings page change (signing in again after a password change) was tested through the same API calls the page makes, but not by clicking through a real browser.
- **Outside services not exercised.** The Pathao API, Cloudinary uploads, SMTP delivery and the Google and Facebook sign-in flows were reviewed in code only.
- **Live infrastructure not inspected.** The cPanel, Passenger and web-server configuration (which headers the proxy adds or removes, TLS, HSTS on the host) is outside the repository and was not examined. No tests were run against the live site.
- **Client components** were reviewed for unsafe HTML and use of environment variables, not line by line.

# 3. Initial Security Assessment

Confirmed findings before remediation (scanner false positives excluded, see section 4.4):

| Severity | Number of Findings |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 3 |
| Low | 11 |
| Informational | 6 |
| **Total** | **20** |

| ID | Title | Severity | Status |
|---|---|---|---|
| SEC-01 | Registered checkout charged the price saved in the cart, not the live price | Medium | Fixed |
| SEC-02 | Guests could reuse a coupon limited per customer | Medium | Fixed |
| SEC-03 | Sessions stayed valid after a password change or reset | Medium | Fixed |
| SEC-04 | No upper bound on product-list page size; unbounded search results | Low | Fixed |
| SEC-05 | Admin sign-in log recorded an IP address the visitor can forge | Low | Fixed |
| SEC-06 | Maintenance secret compared in non-constant time | Low | Fixed |
| SEC-07 | Staff image upload accepted SVG files | Low | Fixed |
| SEC-08 | Unlimited current-password guessing; no type checks on password change | Low | Fixed |
| SEC-09 | Vulnerable PostCSS in the build toolchain | Low | Fixed |
| SEC-10 | Docker container ran as root | Low | Fixed |
| SEC-11 | Account existence revealed by sign-in and code messages | Low | Accepted risk |
| SEC-12 | Anyone can lock an admin account for 15 minutes | Low | Accepted risk |
| SEC-13 | Coupon total-use limit can be exceeded by simultaneous orders | Low | Open |
| SEC-14 | No script Content-Security-Policy; short HSTS | Low | Open |
| SEC-15 | Leftover demo API route `/api/hello` | Info | Fixed |
| SEC-16 | Pathao handshake returns the integration secret to any caller | Info | Accepted (by design) |
| SEC-17 | Unused bootstrap admin credentials in the local `.env` | Info | Action needed |
| SEC-18 | Session secret also used as the email-link signing key | Info | Accepted risk |
| SEC-19 | Profile update returns raw database validation messages | Info | Open |
| SEC-20 | Auto-sign-in token stored in plain text | Info | Accepted risk |

# 4. Detailed Vulnerability Findings

Line numbers refer to commit `b5a4c40`, before remediation.

## SEC-01: Registered checkout charged the price saved in the cart, not the live price

- **Severity:** Medium
- **Location:** `lib/services/checkoutService.js:40-50` (`resolveLineItems`, line 47); price saved in `pages/api/cart/index.js:82`
- **Category:** Business logic: price manipulation

**Technical explanation.** When a signed-in customer adds an item, the cart saves `unitPriceSnapshot`, the price at that moment. At checkout, registered orders were priced from this saved value, and the product was not read again. Guest orders, by contrast, are priced from the live product. The bag page shows registered customers the live price (`hooks/useCart.js` reads `product.price` / `salePrice`), so the amount charged could differ from the amount shown.

**Root cause.** A saved price was treated as authoritative, and the product's current status was never checked again at checkout.

**Exploitation scenario.** A customer adds items during a sale, or while a price is entered wrongly (for example 10 instead of 1,000), and keeps them in the bag. After the sale ends or the price is corrected, they check out and pay the old price. The same path let a customer order a product that had since been set to Draft, Archived or Sold Out.

**Business impact.** Direct revenue loss on any order affected, and orders for products that are no longer sold.

**Recommended remediation.** Price registered orders from the live product at checkout, and refuse products that are not Active, as the guest path already does.

**Remediation performed.** `resolveLineItems` now loads the products in the cart (in the same transaction) and uses `salePrice ?? price` through a shared `currentPrice()` helper. A line whose product is missing or not Active is refused with "One of the items in your bag is no longer available. Please update your bag." Guest product ids are now checked with `isValidObjectId` before the lookup, so a malformed id returns a clear 400 instead of a server error.

**Verification.** Test `SEC-01` (two cases). A cart line was saved at 10 and the product now costs 1,000. *Original code:* order subtotal **10**, and an Archived product was ordered (**201**). *Fixed code:* subtotal **1,000**, and the Archived product was refused (**400**).

**Status:** Fixed.

## SEC-02: Guests could reuse a coupon limited per customer

- **Severity:** Medium
- **Location:** `lib/services/checkoutService.js:130-133` (`applyCoupon`)
- **Category:** Business logic: workflow bypass

**Technical explanation.** `maxUsagePerCustomer` was checked only when a `userId` existed (`if (userId && coupon.maxUsagePerCustomer)`). Guest checkout has no user id, so the limit was skipped.

**Root cause.** The per-customer rule had no definition of who "a customer" is for guest orders.

**Exploitation scenario.** A welcome coupon limited to one use per customer is used again and again by checking out as a guest, limited only by the coupon's total-use limit (if any).

**Business impact.** Discounts beyond what was intended, which matters most for coupons with no total limit.

**Recommended remediation.** Identify a guest by the phone number given at checkout (already the key used by the order rate limit) and count earlier orders that used the coupon with that number.

**Remediation performed.** A new `guestCouponUses()` counts earlier orders with this coupon code where the guest phone or delivery phone matches the last 10 digits. This includes orders placed while signed in, so signing out does not help. Only digits reach the pattern, so typed input cannot change what it matches. A guest without a 10-digit phone cannot use a coupon that has a per-customer limit.

**Verification.** Test `SEC-02`: two guest orders with the same phone and a coupon limited to 1 use. *Original code:* second order **201** (coupon applied again). *Fixed code:* second order **400** "You have already used this coupon the maximum number of times."

**Status:** Fixed. Residual risk: a guest who uses a different real phone number each time is not linked. Cash on delivery needs a working number, which limits this.

## SEC-03: Sessions stayed valid after a password change or reset

- **Severity:** Medium
- **Location:** `lib/auth/authOptions.js:175` (30-day JWT), `:262-279` (revalidation); `pages/api/users/password.js`; `pages/api/auth/reset-password.js`; `lib/auth/adminInvite.js`
- **Category:** Session management

**Technical explanation.** Sessions are stateless JWTs valid for 30 days. Every 5 minutes the server re-reads the account, but only checked that it still existed (and, for staff, that it was active). Changing or resetting the password did not end existing sessions.

**Root cause.** Nothing tied a session to the password it was created with.

**Exploitation scenario.** Someone has a customer's or staff member's session: a shared or lost computer, a copied cookie. The owner notices and resets the password, but the attacker's session keeps working for up to 30 days, with access to order history, addresses and phone numbers (customers) or the admin panel (staff).

**Business impact.** A password reset, the usual response to a suspected compromise, did not remove the attacker.

**Recommended remediation.** Bind each session to the current password and end it when the password changes, without a schema change or mass sign-out.

**Remediation performed.** At sign-in, a short fingerprint of the stored password hash (`sha256`, 22 characters) is placed in the encrypted session token. It is never copied to the session the browser can read. At each 5-minute re-check (and on `session.update()`), the fingerprint is compared with the current hash for customers and staff. On a mismatch the session ends; next-auth clears the cookie, as it already does for a deactivated admin. Sessions created before this change adopt the fingerprint at their first check, so deploying does not sign anyone out. The settings page now signs the customer in again with the new password right after a successful change, so their own browser stays signed in.

**Verification.** Test `SEC-03`: two sessions; one changes the password; the other is re-checked. *Original code:* the old session was **still signed in**. *Fixed code:* the old session ends and `/api/users/profile` returns **401**, while signing in again with the new password works (**200**).

**Status:** Fixed. Sessions end within at most 5 minutes (the existing re-check interval). Staff API calls also re-read the account on every request.

## SEC-04: No upper bound on product-list page size; unbounded search results

- **Severity:** Low
- **Location:** `pages/api/products/index.js:12-13`; `pages/api/search.js:28-38`
- **Category:** Resource exhaustion

**Explanation and scenario.** `limit` was `Number(limit) || 12` with no maximum, so one anonymous request (`?limit=100000`) made the server load every product with its variants and stock. A negative `page` became a negative skip and a server error. `/api/search` (not used by the current UI) returned every match.

**Remediation performed.** `limit` is now a whole number from 1 to 500 (the largest size the shop itself requests, in `hooks/useProductFacets.js`), and `page` is at least 1. Search returns at most 50 results.

**Verification.** Test `SEC-04` with 1,014 products. *Original:* `limit=100000` returned **1,014** products, and `page=-1` returned **500**. *Fixed:* **500** products, and `page=-1` returns **200**.

**Status:** Fixed.

## SEC-05: Admin sign-in log recorded an IP address the visitor can forge

- **Severity:** Low
- **Location:** `lib/auth/authOptions.js:28-33` (`logAdminActivity`)
- **Category:** Audit log integrity

**Explanation and scenario.** The admin sign-in log took the first `X-Forwarded-For` entry, which the visitor writes. Someone trying admin passwords could have every attempt logged under a made-up address, misleading an investigation. The app already had a safe value: `pages/api/auth/[...nextauth].js` overwrites `x-client-ip` with the address taken from the connection or added by the proxy.

**Remediation performed.** The log now uses that server-set `x-client-ip`.

**Verification.** Test `SEC-05`, sending `X-Forwarded-For: 6.6.6.6, 7.7.7.7`. *Original:* the log recorded **6.6.6.6** (the forged entry). *Fixed:* it records the address added by the proxy.

**Status:** Fixed.

## SEC-06: Maintenance secret compared in non-constant time

- **Severity:** Low
- **Location:** `pages/api/cron/sync-pathao-locations.js:28`; `pages/api/dev/reset-pathao.js:16`
- **Category:** Authentication: timing side channel

**Explanation.** The `CRON_SECRET` bearer value was compared with `!==`, which can stop at the first wrong character. Over the internet this is hard to exploit, but the webhook route in the same project already compares secrets in constant time.

**Remediation performed.** A new helper, `lib/security/cronSecret.js`, hashes both values and compares them with `crypto.timingSafeEqual`. Both routes use it. Behaviour is otherwise unchanged (an unset secret still refuses everything).

**Verification.** Test `SEC-06`: a missing, wrong or almost-right secret gives **401**, and the correct one gives **200**, on both builds (correct behaviour was kept). Timing safety is shown by review: Semgrep and the independent `/security-review` raised nothing.

**Status:** Fixed.

## SEC-07: Staff image upload accepted SVG files

- **Severity:** Low
- **Location:** `pages/api/admin/upload.js:22`
- **Category:** Stored cross-site scripting (defence in depth)

**Explanation.** The filter accepted any `image/*` type, including `image/svg+xml`, which can carry script. Files are served from Cloudinary's domain, not the shop's, so the impact is limited. The customer avatar upload already refuses SVG.

**Remediation performed.** The staff upload refuses SVG in the same way.

**Verification.** Test `SEC-05` (second part): an SVG containing a script gets **400** "No images received." from the fixed build.

**Status:** Fixed.

## SEC-08: Unlimited current-password guessing; no type checks on password change

- **Severity:** Low
- **Location:** `pages/api/users/password.js:14-21`
- **Category:** Brute force; input validation

**Explanation.** Anyone with a signed-in browser (for example a shared computer) could try current passwords without limit, then take over the account by changing the password. Values that were not text reached `bcrypt.compare` and caused server errors.

**Remediation performed.** Both fields must be non-empty text. A new limit, `passwordChangePerUser`, allows 10 attempts per account every 15 minutes. A missing account returns 404 instead of a crash.

**Verification.** Test `SEC-08`. *Original:* the 11th wrong attempt was still **400**. *Fixed:* attempts 1 to 10 give **400** and the 11th gives **429**. An object sent as the password no longer causes a 500.

**Status:** Fixed.

## SEC-09: Vulnerable PostCSS in the build toolchain

- **Severity:** Low (the advisory is rated High; it is reachable only at build time)
- **Location:** `package-lock.json`: `postcss@8.5.15`, through `@tailwindcss/postcss@4.3.1`
- **Category:** Vulnerable dependency

**Explanation.** GHSA-fxqj-rqcc-2cmp and GHSA-r28c-9q8g-f849: PostCSS can read arbitrary `.map` files through a crafted `sourceMappingURL`. PostCSS here only processes the project's own CSS during `next build`, so it cannot be reached from the live site.

**Remediation performed.** `npm audit fix` (without `--force`) updated the lockfile only: `@tailwindcss/postcss` and `tailwindcss` 4.3.1 → 4.3.5 and `postcss` 8.5.15 → 8.5.34. `package.json` ranges did not change. Next.js's own bundled PostCSS (8.5.23) is outside the affected range.

**Verification.** `npm audit`: 2 advisories before, **0** after. The production build passes with the new versions.

**Status:** Fixed.

## SEC-10: Docker container ran as root

- **Severity:** Low
- **Location:** `Dockerfile:12-19`
- **Category:** Insecure configuration (Semgrep `dockerfile.security.missing-user`)

**Explanation.** The final image had no `USER`, so the app ran as root inside the container. A flaw in the app would then give root inside the container. The live site uses cPanel, not this image, so the impact today is limited.

**Remediation performed.** `USER node` (the official image's unprivileged user) before `CMD`.

**Verification.** The Semgrep result is gone after the change. The image was not built in this audit.

**Status:** Fixed.

## SEC-11: Account existence revealed by sign-in and code messages

- **Severity:** Low
- **Location:** `lib/auth/authOptions.js:115` ("No account found with this email."); `pages/api/auth/forgot-password.js:21`; `resend-code.js`; `verify.js`
- **Category:** User enumeration

**Explanation.** Different messages for "no account" and "wrong password" reveal whether an email is registered. Sign-up must reveal this anyway ("Email already in use"), and every one of these endpoints is rate-limited per IP address and per email.

**Decision.** Accepted risk. Making only some of these messages generic would change what customers see without removing the leak (sign-up still shows it). Revisit if enumeration becomes a concern.

**Status:** Accepted risk.

## SEC-12: Anyone can lock an admin account for 15 minutes

- **Severity:** Low
- **Location:** `lib/auth/authOptions.js:17-18, 86-89`
- **Category:** Denial of service against staff accounts

**Explanation.** Five wrong passwords lock a staff account for 15 minutes. Anyone who knows a staff email can keep it locked. This is a trade-off for brute-force protection, and the per-email rate limit (30 per 15 minutes) still allows this.

**Recommendation.** If it happens: lock per email and IP address instead of per account, or add a CAPTCHA after failures. A Super Admin can unlock an account in Admin Accounts.

**Status:** Accepted risk.

## SEC-13: Coupon total-use limit can be exceeded by simultaneous orders

- **Severity:** Low
- **Location:** `lib/services/checkoutService.js:127-128`
- **Category:** Race condition

**Explanation.** The total limit is checked by counting `CouponUsage` documents inside the transaction. Two orders at the same moment both see "1 use left" and both insert a new record, so the transactions do not conflict and the limit can be passed by a few uses.

**Recommendation.** Keep a use counter on the coupon and update it atomically with a condition (`$inc` with `usedCount < maxUsageTotal`) in the same transaction. This adds a field to the Coupon schema, so it was left for a separate review, as the audit brief requires.

**Status:** Open.

## SEC-14: No script Content-Security-Policy; short HSTS

- **Severity:** Low
- **Location:** `next.config.mjs:7-15`
- **Category:** Missing hardening headers

**Explanation.** Good headers are already sent (`X-Frame-Options`, `frame-ancestors`, `object-src 'none'`, `base-uri`, `nosniff`, Referrer-Policy, Permissions-Policy). The CSP has no `script-src` or `default-src`, so it gives no second line of defence against injected script. HSTS lasts 30 days and has no `includeSubDomains`.

**Recommendation.** Roll out a CSP with nonces in `Content-Security-Policy-Report-Only` first, covering Next.js inline scripts, the checkout guard script in `_document.js`, Cloudinary images and any analytics, then enforce it. Once every subdomain serves HTTPS, raise HSTS to `max-age=31536000; includeSubDomains`. Neither change could be tested safely without a browser test of the live pages, so neither was made.

**Status:** Open.

## SEC-15: Leftover demo API route

- **Severity:** Informational
- **Location:** `pages/api/hello.js`
- **Explanation.** The Next.js starter route was still public. It was harmless, but unneeded attack surface. Nothing referred to it.
- **Remediation performed.** Deleted.
- **Verification.** Test `SEC-15`: **200** before, **404** after.
- **Status:** Fixed.

## SEC-16: Pathao handshake returns the integration secret to any caller

- **Severity:** Informational
- **Location:** `pages/api/webhooks/pathao.js:27-30`
- **Explanation.** The `webhook_integration` handshake sends back `PATHAO_WEBHOOK_INTEGRATION_SECRET` to anyone who asks, because this is how Pathao's protocol works. The code documents this, and status updates are authenticated separately with `PATHAO_WEBHOOK_SECRET` using a constant-time comparison. The two secrets must stay different.
- **Status:** Accepted (by design).

## SEC-17: Unused bootstrap admin credentials in the local `.env`

- **Severity:** Informational
- **Location:** `.env` on the developer machine (not committed; `.gitignore` covers `.env*`, and git history contains none)
- **Explanation.** `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` are still set, but `npm run create-admin` now asks for these interactively and does not read them.
- **Required action (owner).** Remove both lines from `.env`. If that password is still used by any admin account, change the account's password in the admin panel. The audit did not edit `.env` or print any value.
- **Status:** Action needed.

## SEC-18: Session secret also used as the email-link signing key

- **Severity:** Informational
- **Location:** `lib/email/unsubscribe.js:9`
- **Explanation.** Unsubscribe and confirmation links are HMAC-signed with `NEXTAUTH_SECRET`. The construction is sound (purpose-prefixed values, constant-time comparison), but rotating the session secret also breaks every unsubscribe link already sent.
- **Recommendation.** Use a separate `EMAIL_LINK_SECRET` the next time the key needs to change.
- **Status:** Accepted risk.

## SEC-19: Profile update returns raw database validation messages

- **Severity:** Informational
- **Location:** `pages/api/users/profile.js:54`
- **Explanation.** `err.message` from Mongoose is returned to the signed-in customer. This shows internal field names and casting details, but nothing secret.
- **Recommendation.** Return a fixed message, or map known validation errors to friendly ones.
- **Status:** Open.

## SEC-20: Auto-sign-in token stored in plain text

- **Severity:** Informational
- **Location:** `pages/api/auth/verify.js:31-32`; compared in `lib/auth/authOptions.js:124`
- **Explanation.** After email verification a 256-bit random token valid for 5 minutes, for one use only, is stored unhashed and compared with `===`. Someone able to read the database at that moment could use it, but such a person already has the data it protects.
- **Recommendation.** Store a SHA-256 hash, as admin invitation links already do (`lib/auth/adminInvite.js`).
- **Status:** Accepted risk.

## 4.4 Scanner results investigated and rejected (false positives)

| Scanner result | Location | Why it is not a vulnerability |
|---|---|---|
| Semgrep `react-dangerouslysetinnerhtml` | `pages/blog/[slug].js:55` | JSON-LD `<script>`; content goes through `utils/jsonLd.js`, which escapes every `<` as `<`, so admin text such as `</script>` cannot end the tag. |
| Semgrep `react-dangerouslysetinnerhtml` | `pages/faqs.js:44` | Same JSON-LD pattern and escaping. |
| Semgrep `react-dangerouslysetinnerhtml` | `pages/products/[id].js:88` | Same JSON-LD pattern and escaping. |

## 4.5 Areas reviewed with no finding

These were checked specifically and found sound. They are listed so the team knows they were covered:

- **Access control:** all 61 staff routes require a permission, which is checked on the server against the database on every request (`requireAdmin`). Customer routes filter by the session's user id (orders, addresses, cart, wishlist, invoice page), so no IDOR was found. Order tracking needs the order number plus the full phone number, with three rate limits.
- **Privilege escalation:** an admin cannot grant permissions they do not hold, change their own role, lock themselves out, or remove the last Super Admin (`lib/admin/access.js`, account and role routes).
- **NoSQL injection:** request bodies are type-checked before queries. Query-string values are strings or string arrays and are used as values, never as operators. Regexes are built from `escapeRegex()` output.
- **XSS:** React escaping everywhere. No `dangerouslySetInnerHTML` except the escaped JSON-LD above and a fixed script. Email HTML escapes every value (`lib/email/blocks.js`) and allows only `http(s)` links. Admin-entered links must be site paths (`//` and `\` are refused), and admin images must come from the shop's own Cloudinary account.
- **Open redirect:** the sign-in return path is limited to product pages (`utils/returnPath.js`), and next-auth only allows redirects to the same site.
- **CSRF:** next-auth's own routes use a CSRF token. Other state-changing routes rely on `SameSite=Lax` session cookies, so the browser does not send them on cross-site POSTs. No state changes on GET.
- **Codes and tokens:** 6-digit codes come from `crypto.randomInt`, expire after 5 minutes and allow 5 attempts, counted atomically before comparison. Admin invitation links store only a SHA-256 hash and are compared in constant time.
- **Passwords:** bcrypt (cost 10) and never selected by default. Neither the reset token nor the verification code is ever returned in API responses.
- **Uploads:** size limits, image MIME filter, files stored on Cloudinary (no local paths, so no path traversal), and folder names limited to `[a-z-]`.
- **Secrets:** nothing committed in 137 commits. No server-only environment variable is used in client code. The deploy script never uploads `.env`.
- **Webhook:** Pathao status updates require a secret compared in constant time.

# 5. Remediation Summary

| Category | Change | Files |
|---|---|---|
| Business logic: pricing | Registered checkout uses the live price and refuses products that are not Active. Guest product ids are validated. | `lib/services/checkoutService.js` |
| Business logic: coupons | Guests held to the per-customer limit, by phone number. | `lib/services/checkoutService.js` |
| Session management | Password fingerprint in the encrypted token, checked at each re-check, for customers and staff. Settings page signs in again after a change. | `lib/auth/authOptions.js`, `pages/account/settings.js` |
| Brute force and input validation | Password change: type checks, 10 attempts per 15 minutes per account, safe handling of a missing user. | `pages/api/users/password.js`, `lib/security/rateLimit.js` |
| Authentication: secrets | Constant-time `CRON_SECRET` check shared by both maintenance routes. | `lib/security/cronSecret.js` (new), `pages/api/cron/sync-pathao-locations.js`, `pages/api/dev/reset-pathao.js` |
| Audit integrity | Admin sign-in log uses the IP address set by the server. | `lib/auth/authOptions.js` |
| Resource limits | Product list limited to 500 per page, page at least 1. Search limited to 50. | `pages/api/products/index.js`, `pages/api/search.js` |
| Uploads | SVG refused in staff uploads. | `pages/api/admin/upload.js` |
| Attack surface | Demo route removed. | `pages/api/hello.js` (deleted) |
| Dependencies | Tailwind CSS toolchain updated in the lockfile (PostCSS advisories). | `package-lock.json` |
| Container | Runs as an unprivileged user. | `Dockerfile` |
| Tests | Nine security regression tests and an `npm run test:security` script. | `tests/security/security.test.mjs` (new), `package.json` |

**Changes that users will notice:**

1. A signed-in customer now pays the live price, which is the price the bag page already showed.
2. Checkout tells the customer to update their bag if a product in it is no longer for sale.
3. A guest using a coupon with a per-customer limit must give a full phone number. Checkout already requires a phone number.
4. After a password change or reset, the account's other signed-in browsers are signed out within 5 minutes. The browser where the change was made stays signed in.
5. Staff can no longer upload SVG pictures.

# 6. Dependency Security Assessment

| Package | Affected version | Advisory | Fixed version (installed) | Reachable in production |
|---|---|---|---|---|
| `postcss` (via `@tailwindcss/postcss`) | 8.5.15 (≤ 8.5.22) | GHSA-fxqj-rqcc-2cmp, GHSA-r28c-9q8g-f849 (High) | 8.5.34 | No: build time only |
| `@tailwindcss/postcss` | 4.3.1 | depends on vulnerable `postcss` (Moderate) | 4.3.5 | No: build time only |

Other lockfile changes from the same `npm audit fix` were patch and minor updates within the existing ranges (`tailwindcss`, `@tailwindcss/node`, `@tailwindcss/oxide*`, `lightningcss*`, `enhanced-resolve`, `magic-string`, `tapable`, `graceful-fs`, `@jridgewell/*`), all build tools. No runtime dependency changed. `package.json` dependency ranges did not change.

**Remaining dependency risk:** `npm audit` reports 0 known vulnerabilities across 183 packages. No package was checked for malicious behaviour beyond the advisory database. All dependencies are well-known public packages, and the project is `private`, so there is no dependency-confusion risk from an unscoped internal package name. Next.js (16.4.6) and next-auth (4.24.15) have no open advisories at the time of the audit. next-auth v4 is in maintenance mode, so plan a move to Auth.js v5 in the longer term.

# 7. Security Verification Results

| Check | Result | Details |
|---|---|---|
| TypeScript | Not applicable | JavaScript project; there is no TypeScript configuration or source to type-check. |
| ESLint | Not run | The project has no ESLint configuration or dependency. Adding one was outside the audit's scope. |
| Production build | Pass | `next build` of the fixed code (and of the original, for comparison) against the local test database: exit 0. The only warnings are existing Mongoose schema warnings. |
| Unit tests | Not applicable | The project has no unit test suite. |
| Integration tests | Pass | `npm run test:security`: **9 of 9 pass** on the fixed build; **1 of 9** pass on the original build (each of the 8 failures shows the vulnerability, see section 8). |
| End-to-end (browser) tests | Not run | No browser test suite exists. The settings page's sign-in after a password change was tested through the same API calls, not in a browser. |
| Semgrep | Pass | 118 rules, 477 tracked files: 4 results before, 3 after. All 3 left are verified false positives (section 4.4). New untracked files scanned separately: 0 results. |
| Claude Security | Not run | The plugin's scan needs the Workflow tool, which was unavailable in this session, and the plugin forbids other agents standing in for it. As an alternative, Claude Code's `/security-review` reviewed the remediation diff: no findings at confidence 8 or above. |
| Dependency audit | Pass | `npm audit`: 2 advisories before (1 High, 1 Moderate), 0 after. |
| Security Guidance | Partially verified | Pattern checks ran after all 27 file edits and writes: 0 warnings. The plugin's model review of the diff runs when the work session ends, so it was not available when this report was written. |

# 8. Before and After Security Comparison

## 8.1 Findings by severity

| Severity | Before | Fixed | Accepted risk | Open or action needed | After (remaining) |
|---|---|---|---|---|---|
| Critical | 0 | 0 | 0 | 0 | 0 |
| High | 0 | 0 | 0 | 0 | 0 |
| Medium | 3 | 3 | 0 | 0 | **0** |
| Low | 11 | 7 | 2 (SEC-11, 12) | 2 (SEC-13, 14) | **4** |
| Informational | 6 | 1 | 3 (SEC-16, 18, 20) | 2 (SEC-17, 19) | **5** |
| **Total** | **20** | **11** | **5** | **4** | **9** |

No finding is partially fixed.

## 8.2 Tool results

| Measure | Before | After |
|---|---|---|
| Semgrep results (true positives) | 4 (1) | 3 (0) |
| npm audit advisories | 2 (1 High, 1 Moderate) | 0 |
| Security regression tests passing | 1 / 9 | 9 / 9 |

## 8.3 Regression test evidence

| Test | Original code (`b5a4c40`) | Fixed code |
|---|---|---|
| SEC-01 live price | charged **10** (cart price) | charged **1,000** (live price) |
| SEC-01 product not for sale | order accepted (**201**) | refused (**400**) |
| SEC-02 guest coupon reuse | second use accepted (**201**) | refused (**400**) |
| SEC-03 session after password change | old session **still signed in** | old session ended (**401**); new sign-in works |
| SEC-08 password guessing | 11th attempt **400** (no limit) | 11th attempt **429** |
| SEC-04 page size | **1,014** products in one response | **500** |
| SEC-05 forged IP address in admin log | logged **6.6.6.6** | logged the address added by the proxy |
| SEC-07 SVG upload | not reached (test stopped at SEC-05 on the original code) | refused (**400**) |
| SEC-06 maintenance secret | correct behaviour on both builds | correct behaviour on both builds |
| SEC-15 `/api/hello` | **200** | **404** |

# 9. Remaining Security Risks

**Open findings** (no Medium or higher):

- **SEC-13**, coupon total-limit race: needs an atomic counter and a schema field, so it was left for separate review.
- **SEC-14**, CSP and HSTS: needs a staged rollout with browser testing on the live pages.
- **SEC-19**, raw validation messages: a small change, which should be agreed together with the wording customers see.

**Accepted risks:** SEC-11 (account enumeration), SEC-12 (admin lockout), SEC-16 (Pathao handshake, by design), SEC-18 (shared signing key), SEC-20 (plain-text short-lived token).

**Actions outside the repository:**

1. **Deploy** the changes (`npm run deploy`) after review. They have not been committed or deployed. Existing sessions will not be signed out by the deployment.
2. **Remove** `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` from the local `.env` (SEC-17).
3. **Check the live proxy**: the IP rate limits and the admin log rely on the hosting proxy adding the real client address as the last `X-Forwarded-For` entry. Test this once on the live host by sending a forged header and confirming the limits still apply.
4. **Keep** `PATHAO_WEBHOOK_SECRET` and `PATHAO_WEBHOOK_INTEGRATION_SECRET` set to different values in cPanel.

No credentials were found exposed, so no rotation is required.

**Limitations of this audit** are listed in section 2.4. The most significant is that the Claude Security multi-agent scan could not run in this session.

# 10. Future Security Recommendations

1. **Scan in CI.** When the planned GitHub Actions deployment ("option B") is built, add jobs for `npm audit --audit-level=high`, Semgrep (`semgrep ci` with the rulesets above) and `npm run test:security` against a disposable MongoDB service container. Block the deployment if any of them fails.
2. **Monitor dependencies.** Turn on GitHub Dependabot alerts and security updates. Review the Next.js and next-auth release notes monthly, and plan the move from next-auth v4 to Auth.js v5.
3. **Run Claude Security** in a session where workflows are enabled (`/config` → Dynamic workflows), as a full-repository scan, then periodically on changed code.
4. **Manage secrets.** Keep secrets only in cPanel environment settings. Use separate keys for separate purposes (SEC-18). Rotate `NEXTAUTH_SECRET`, SMTP, Cloudinary and Pathao credentials if a staff device is lost or a staff member leaves. Never paste `.env` contents into tickets or chats.
5. **Strengthen sessions.** Consider shortening the session lifetime from 30 days to 7–14 days for staff, and adding two-factor authentication for Super Admin accounts.
6. **Content-Security-Policy.** Follow the staged plan in SEC-14.
7. **Secure development habits.** Keep the existing patterns: `adminRoute()` for every new staff route, `requireCustomer()` plus filtering by `user` for customer data, `escapeRegex()` for search input, `allowRequest()` for any public form. Add a regression test with each security fix.
8. **Audit regularly.** Repeat this audit after major features (online payments, Pathao integration, online returns) and at least once a year. Online payments in particular will need webhook signature verification and server-side amount checks.
9. **Logging and monitoring.** Watch the admin sign-in log and the 429 responses for spikes, and review the audit log of staff actions regularly.

# 11. Final Assessment

The evidence supports this assessment. Before the audit, the application's security posture was **good**: strong authentication and access control, no injection or XSS paths found, no exposed secrets. Its weaknesses were in business rules and session lifetime rather than in basic defences. After remediation, **no Critical, High or Medium findings remain open**. Each fixed issue is shown fixed by a test that fails on the original code and passes on the fixed code, by the Semgrep and npm audit results, and by an independent review of the changes.

What remains is four Low and five Informational items, each with a documented decision or next step. The posture now depends on deploying these changes and on scanning in CI. This report does not claim the application is free of vulnerabilities: it covers the revision named above, within the methods and limitations of section 2.
