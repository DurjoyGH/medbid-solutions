// lib/auth/authOptions.js
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import FacebookProvider from 'next-auth/providers/facebook';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import AdminUser from '@/models/AdminUser';
import Role from '@/models/Role';
import LoginActivity from '@/models/LoginActivity';
import { sendVerificationEmail } from '@/lib/email/emails';
import { alertNewCustomer } from '@/lib/notifications/adminAlerts';
import { setVerificationCode } from '@/lib/auth/otp';
import { countLimits, clearLimit, codeSendRules } from '@/lib/security/rateLimit';
import { PROVIDER_PICTURE } from '@/lib/media/avatar';

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;
const REVALIDATE_MS = 5 * 60 * 1000;

// Legacy field names (`role`, `subRole`) are kept alongside the new
// `accountType`/`roleName`/`permissions` fields so existing frontend checks
// (Navbar, MobileMenu, AccountDropdown) keep working without an immediate
// rewrite. New code should prefer accountType/permissions.
const LEGACY_SUBROLE_MAP = { super_admin: 'super_admin', editor: 'editor', order_manager: 'order_manager', viewer: 'viewer' };

/**
 * A short fingerprint of the stored password hash, kept in the (encrypted) session
 * token. When the password changes or is reset, the fingerprint no longer matches
 * and every older session ends at its next check, so a stolen session cannot
 * outlive a password change.
 */
export const passwordStamp = (hash) => (hash ? crypto.createHash('sha256').update(String(hash)).digest('base64url').slice(0, 22) : null);

/** False when the session was made with a password that has since changed. */
function samePassword(token, hash) {
  const current = passwordStamp(hash);
  // Sessions made before this check existed start being checked from now on.
  if (!token.pwd) {
    token.pwd = current;
    return true;
  }
  return token.pwd === current;
}

// Which client IP to record for an admin sign-in: set by pages/api/auth/[...nextauth].js
// from the connection, not the X-Forwarded-For text that a visitor can write themselves.
const signInIp = (req) => req?.headers?.['x-client-ip'] || 'Unknown';

async function logAdminActivity(req, email, adminUser, success, reason = '') {
  try {
    const ipAddress = signInIp(req);
    const userAgent = req?.headers?.['user-agent'] || '';
    const browser = /Edg/.test(userAgent) ? 'Edge' : /Chrome/.test(userAgent) ? 'Chrome' : /Safari/.test(userAgent) ? 'Safari' : /Firefox/.test(userAgent) ? 'Firefox' : 'Unknown';
    const os = /Windows/.test(userAgent) ? 'Windows' : /Mac OS/.test(userAgent) ? 'MacOS' : /Android/.test(userAgent) ? 'Android' : /iPhone|iPad/.test(userAgent) ? 'iOS' : /Linux/.test(userAgent) ? 'Linux' : 'Unknown';
    const deviceType = /Mobile|iPhone/.test(userAgent) ? 'Mobile' : /iPad/.test(userAgent) ? 'Tablet' : 'Desktop';

    await LoginActivity.create({ adminUser: adminUser?._id || null, email, ipAddress, browser, os, deviceType, success, reason });
  } catch (err) {
    console.error('Failed to log admin activity:', err);
  }
}


export const authOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        autoLoginToken: { label: 'Token', type: 'text' },
      },
      async authorize(credentials, req) {
        await dbConnect();
        const email = typeof credentials.email === 'string' ? credentials.email.toLowerCase().trim() : '';
        if (!email) throw new Error('Invalid email or password.');

        // Set by pages/api/auth/[...nextauth].js. Counted before the password is
        // checked, and the pair is cleared again after a correct one.
        const ip = req?.headers?.['x-client-ip'] || null;
        const pair = `${email} ${ip || ''}`;
        if (await countLimits([['loginPerIp', ip], ['loginPerEmailAndIp', pair], ['loginPerEmail', email]])) {
          throw new Error('Too many sign-in attempts. Please wait 15 minutes and try again.');
        }
        const passed = () => clearLimit('loginPerEmailAndIp', pair);

        // Admins authenticate against a fully separate collection — no
        // OAuth, no phone login, per the DB Design doc's explicit split
        // from customer auth. Checked first since admin emails are distinct.
        const adminUser = await AdminUser.findOne({ email }).select('+password').populate('role');
        if (adminUser) {
          if (adminUser.lockedUntil && adminUser.lockedUntil > new Date()) {
            await logAdminActivity(req, email, adminUser, false, 'Account locked');
            throw new Error('This account is temporarily locked due to too many failed attempts.');
          }
          if (!adminUser.isActive) {
            await logAdminActivity(req, email, adminUser, false, 'Account deactivated');
            throw new Error('This admin account has been deactivated.');
          }

          const validPassword = await adminUser.comparePassword(credentials.password || '');
          if (!validPassword) {
            adminUser.failedLoginCount += 1;
            if (adminUser.failedLoginCount >= MAX_FAILED_LOGIN_ATTEMPTS) {
              adminUser.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
            }
            await adminUser.save();
            await logAdminActivity(req, email, adminUser, false, 'Incorrect password');
            throw new Error('Incorrect password.');
          }

          adminUser.failedLoginCount = 0;
          adminUser.lockedUntil = undefined;
          adminUser.lastLogin = new Date();
          await adminUser.save();
          await logAdminActivity(req, email, adminUser, true);
          await passed();

          return {
            id: adminUser._id.toString(),
            name: adminUser.name,
            email: adminUser.email,
            image: adminUser.image,
            accountType: 'admin',
            roleId: adminUser.role._id.toString(),
            roleName: adminUser.role.name,
            roleSlug: adminUser.role.slug,
            permissions: adminUser.role.permissions,
            pwd: passwordStamp(adminUser.password),
          };
        }

        // Fall back to customer login.
        const user = await User.findOne({ email }).select('+password +verificationCode +verificationCodeExpiresAt +autoLoginToken +autoLoginTokenExpiresAt');
        if (!user) {
          throw new Error('No account found with this email.');
        }

        if (credentials.autoLoginToken) {
          if (
            user.autoLoginToken &&
            user.autoLoginToken === credentials.autoLoginToken &&
            user.autoLoginTokenExpiresAt &&
            user.autoLoginTokenExpiresAt > new Date()
          ) {
            user.autoLoginToken = null;
            user.autoLoginTokenExpiresAt = null;
            user.lastLogin = new Date();
            await user.save();
            await passed();
            return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, accountType: 'customer', isVerified: user.isVerified, pwd: passwordStamp(user.password) };
          }
          throw new Error('Invalid auto login token.');
        }

        const validPassword = await user.comparePassword(credentials.password || '');
        if (!validPassword) {
          throw new Error('Incorrect password.');
        }

        if (!user.isVerified) {
          const expired = !user.verificationCodeExpiresAt || new Date() > user.verificationCodeExpiresAt;
          if (expired && !(await countLimits(codeSendRules(email, ip)))) {
            setVerificationCode(user);
            await user.save();
            try {
              await sendVerificationEmail(user.email, user.verificationCode);
            } catch (e) {
              console.error('Failed to resend verification email:', e);
            }
          }
          await passed();
          throw new Error('unverified');
        }

        user.lastLogin = new Date();
        await user.save();
        await passed();

        return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, accountType: 'customer', isVerified: true, pwd: passwordStamp(user.password) };
      },
    }),
    // FR-001: env-gated so NextAuth never errors on missing credentials in
    // environments where these aren't configured yet.
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET })]
      : []),
    ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
      ? [FacebookProvider({ clientId: process.env.FACEBOOK_CLIENT_ID, clientSecret: process.env.FACEBOOK_CLIENT_SECRET })]
      : []),
  ],

  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },

  callbacks: {
    async signIn({ user, account, profile }) {
      // FR-001: social login is customer-only. Finds-or-creates by email so
      // a social sign-in never duplicates an already-registered identity.
      if (account?.provider === 'google' || account?.provider === 'facebook') {
        if (!user.email || profile?.email_verified === false) return false;
        try {
        await dbConnect();
        let existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
          existingUser = await User.create({
            name: user.name || 'MedBid Solutions Customer',
            email: user.email,
            password: crypto.randomBytes(24).toString('hex'), // unusable random password; social-only account
            image: user.image || '',
            isVerified: true,
            lastLogin: new Date(),
            oauthAccounts: [{ provider: account.provider, providerUserId: account.providerAccountId }],
          });
          await alertNewCustomer(existingUser);
        } else {
          existingUser.lastLogin = new Date();
          // Facebook picture links expire, so a picture that came from a provider is
          // refreshed at each sign-in. One the customer uploaded is never replaced.
          if (user.image && (!existingUser.image || PROVIDER_PICTURE.test(existingUser.image))) existingUser.image = user.image;
          const alreadyLinked = existingUser.oauthAccounts.some((o) => o.provider === account.provider);
          if (!alreadyLinked) existingUser.oauthAccounts.push({ provider: account.provider, providerUserId: account.providerAccountId });
          if (!existingUser.isVerified) {
            // Nobody had proved they own this address, so whoever chose the
            // password may be someone else. It must not start working now.
            existingUser.password = crypto.randomBytes(24).toString('hex');
            existingUser.verificationCode = undefined;
            existingUser.verificationCodeExpiresAt = undefined;
            existingUser.resetToken = undefined;
            existingUser.resetTokenExpiry = undefined;
            existingUser.autoLoginToken = undefined;
            existingUser.autoLoginTokenExpiresAt = undefined;
            existingUser.isVerified = true;
          }
          await existingUser.save();
        }

        user.id = existingUser._id.toString();
        user.accountType = 'customer';
        user.isVerified = true;
        } catch (err) {
          console.error('Social sign-in failed:', err);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user, account, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.accountType = user.accountType;
        token.pwd = user.pwd || null;
        // How this sign-in happened: the settings page offers a password change only for a password sign-in.
        token.signInMethod = account?.provider === 'google' || account?.provider === 'facebook' ? account.provider : 'credentials';
        
        if (account?.provider === 'google' || account?.provider === 'facebook') {
          await dbConnect();
          const dbUser = await User.findOne({ email: user.email }).select('+password');
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.accountType = 'customer';
            token.isVerified = true;
            token.pwd = passwordStamp(dbUser.password);
          }
        } else if (user.accountType === 'admin') {
          token.roleId = user.roleId;
          token.roleName = user.roleName;
          token.roleSlug = user.roleSlug;
          token.permissions = user.permissions;
        } else {
          token.isVerified = user.isVerified;
        }
      }
      if (user) token.checkedAt = Date.now();

      // Re-validate against the DB every few minutes (or on session.update())
      // so deactivated admins / changed roles take effect without waiting for
      // the 30-day JWT to expire. Permissions are never taken from the client.
      const stale = !token.checkedAt || Date.now() - token.checkedAt > REVALIDATE_MS;
      if (token.id && (stale || trigger === 'update')) {
        try {
          await dbConnect();
          if (token.accountType === 'admin') {
            const admin = await AdminUser.findById(token.id).select('+password').populate('role');
            if (!admin || !admin.isActive || !admin.role) return null;
            if (!samePassword(token, admin.password)) return null;
            token.roleId = admin.role._id.toString();
            token.roleName = admin.role.name;
            token.roleSlug = admin.role.slug;
            token.permissions = admin.role.permissions;
          } else {
            const u = await User.findById(token.id).select('isVerified +password');
            if (!u) return null;
            if (!samePassword(token, u.password)) return null;
            token.isVerified = u.isVerified;
          }
          token.checkedAt = Date.now();
        } catch (err) {
          console.error('Session revalidation failed:', err);
        }
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.accountType = token.accountType;
      if (token.accountType === 'admin') {
        session.user.roleId = token.roleId;
        session.user.roleName = token.roleName;
        session.user.permissions = token.permissions || [];
        // Legacy fields — remove once Navbar/MobileMenu/AccountDropdown are migrated to accountType/permissions.
        session.user.role = 'admin';
        session.user.subRole = LEGACY_SUBROLE_MAP[token.roleSlug] || null;
      } else {
        session.user.isVerified = token.isVerified;
        session.user.role = 'customer';
        session.user.signInMethod = token.signInMethod || null;
      }
      return session;
    },
  },

  pages: { signIn: '/auth/login', error: '/auth/login' },
  useSecureCookies: process.env.NODE_ENV === 'production',
  secret: process.env.NEXTAUTH_SECRET,
};
