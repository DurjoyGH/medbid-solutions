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
import { generateOtp, otpExpiry } from '@/lib/auth/otp';

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

// Legacy field names (`role`, `subRole`) are kept alongside the new
// `accountType`/`roleName`/`permissions` fields so existing frontend checks
// (Navbar, MobileMenu, AccountDropdown) keep working without an immediate
// rewrite. New code should prefer accountType/permissions.
const LEGACY_SUBROLE_MAP = { super_admin: 'super_admin', editor: 'editor', order_manager: 'order_manager', viewer: 'viewer' };

async function logAdminActivity(req, email, adminUser, success, reason = '') {
  try {
    const ipAddress =
      req?.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
      req?.headers?.['x-real-ip'] ||
      req?.socket?.remoteAddress ||
      'Unknown';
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
        const email = credentials.email?.toLowerCase().trim();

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
          };
        }

        // Fall back to customer login.
        const user = await User.findOne({ email }).select('+password +verificationCode +verificationCodeExpiresAt');
        if (!user) {
          throw new Error('No account found with this email.');
        }

        if (credentials.autoLoginToken) {
          if (user.autoLoginToken === credentials.autoLoginToken) {
            user.autoLoginToken = null;
            user.lastLogin = new Date();
            await user.save();
            return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, accountType: 'customer', isVerified: user.isVerified };
          }
          throw new Error('Invalid auto login token.');
        }

        const validPassword = await user.comparePassword(credentials.password || '');
        if (!validPassword) {
          throw new Error('Incorrect password.');
        }

        if (!user.isVerified) {
          if (!user.verificationCodeExpiresAt || new Date() > user.verificationCodeExpiresAt) {
            user.verificationCode = generateOtp();
            user.verificationCodeExpiresAt = otpExpiry();
            await user.save();
            try {
              await sendVerificationEmail(user.email, user.verificationCode);
            } catch (e) {
              console.error('Failed to resend verification email:', e);
            }
          }
          throw new Error('unverified');
        }

        user.lastLogin = new Date();
        await user.save();

        return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, accountType: 'customer', isVerified: true };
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
    async signIn({ user, account }) {
      // FR-001: social login is customer-only. Finds-or-creates by email so
      // a social sign-in never duplicates an already-registered identity.
      if (account?.provider === 'google' || account?.provider === 'facebook') {
        await dbConnect();
        let existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
          existingUser = await User.create({
            name: user.name || 'MedBid Solutions Customer',
            email: user.email,
            password: crypto.randomBytes(24).toString('hex'), // unusable random password; social-only account
            image: user.image || '',
            isVerified: true,
            oauthAccounts: [{ provider: account.provider, providerUserId: account.providerAccountId }],
          });
        } else {
          const alreadyLinked = existingUser.oauthAccounts.some((o) => o.provider === account.provider);
          if (!alreadyLinked) existingUser.oauthAccounts.push({ provider: account.provider, providerUserId: account.providerAccountId });
          if (!existingUser.isVerified) existingUser.isVerified = true;
          await existingUser.save();
        }

        user.id = existingUser._id.toString();
        user.accountType = 'customer';
        user.isVerified = true;
      }
      return true;
    },

    async jwt({ token, user, account, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.accountType = user.accountType;
        
        if (account?.provider === 'google' || account?.provider === 'facebook') {
          await dbConnect();
          const dbUser = await User.findOne({ email: user.email });
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.accountType = 'customer';
            token.isVerified = true;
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
      // Lets client code call session.update({ permissions }) after a role
      // change so it takes effect without a full re-login — matches
      // FR-022's "next request, not retroactively" requirement.
      if (trigger === 'update' && session?.permissions) {
        token.permissions = session.permissions;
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
      }
      return session;
    },
  },

  pages: { signIn: '/auth/login', error: '/auth/login' },
  secret: process.env.NEXTAUTH_SECRET,
};
