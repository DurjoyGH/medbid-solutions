import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import crypto from "crypto";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import LoginActivity from "@/models/LoginActivity";
import { sendVerificationEmail } from "@/lib/email/emails";

const logActivity = async (req, email, user, success, reason = "") => {
  try {
    let ipAddress = req?.headers?.["x-forwarded-for"] || req?.headers?.["x-real-ip"] || req?.socket?.remoteAddress || "Unknown IP";
    if (ipAddress === "::1" || ipAddress === "127.0.0.1") ipAddress = "127.0.0.1 (Localhost)";
    const userAgent = req?.headers?.["user-agent"] || "";
    
    let browser = 'Unknown';
    if (userAgent.includes('Edg')) browser = 'Edge';
    else if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';

    let os = 'Unknown';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac OS')) os = 'MacOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';

    let deviceType = 'Desktop';
    if (userAgent.includes('Mobile') || userAgent.includes('iPhone')) deviceType = 'Mobile';
    else if (userAgent.includes('iPad')) deviceType = 'Tablet';

    await LoginActivity.create({
      user: user ? user._id : null,
      email,
      ipAddress,
      browser,
      os,
      deviceType,
      success,
      reason
    });
  } catch (error) {
    console.error("Failed to log activity", error);
  }
};

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        autoLoginToken: { label: "Token", type: "text" }
      },
      async authorize(credentials, req) {
        await connectDB();

        const user = await User.findOne({ email: credentials.email });
        if (!user) {
          await logActivity(req, credentials.email, null, false, "No account found");
          throw new Error("No account found with this email.");
        }

        const isAdmin = user.role === "admin";

        if (credentials.autoLoginToken) {
          if (user.autoLoginToken === credentials.autoLoginToken) {
            user.autoLoginToken = null;
            user.lastLogin = new Date();
            await user.save();
            if (isAdmin) await logActivity(req, user.email, user, true);
            return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, role: user.role, subRole: user.subRole };
          }
          if (isAdmin) await logActivity(req, user.email, user, false, "Invalid auto login token");
          throw new Error("Invalid auto login token.");
        }

        const isValid = await user.comparePassword(credentials.password);
        if (!isValid) {
          if (isAdmin) await logActivity(req, user.email, user, false, "Incorrect password");
          throw new Error("Incorrect password.");
        }

        if (!user.isVerified) {
          if (isAdmin) await logActivity(req, user.email, user, false, "Unverified account");
          // Only generate a new code if the existing one is missing or expired
          if (!user.verificationCodeExpiresAt || new Date() > user.verificationCodeExpiresAt) {
            const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
            user.verificationCode = verificationCode;
            user.verificationCodeExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
            await user.save();
            try {
              await sendVerificationEmail(user.email, verificationCode);
            } catch (e) {
              console.error("Failed to resend email in NextAuth", e);
            }
          }
          throw new Error("unverified");
        }

        user.lastLogin = new Date();
        await user.save();
        if (isAdmin) await logActivity(req, user.email, user, true);

        return { id: user._id.toString(), name: user.name, email: user.email, image: user.image, role: user.role, subRole: user.subRole };
      },
    }),
    // NOTE (FR-001): Env-gated — these providers are only registered when
    // credentials are configured, so NextAuth never errors out on missing
    // clientId/secret in environments (like this one) where they're unset.
    // The "Continue with Google/Facebook" buttons are real, working code
    // once GOOGLE_CLIENT_ID/SECRET and FACEBOOK_CLIENT_ID/SECRET are added.
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [GoogleProvider({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        })]
      : []),
    ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
      ? [FacebookProvider({
          clientId: process.env.FACEBOOK_CLIENT_ID,
          clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
        })]
      : []),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    // NOTE (FR-001): "unifying to a single customer identity per verified
    // contact method" / "If the contact method is already associated with an
    // account, the system logs the user into the existing account instead of
    // creating a duplicate." Since this app manages its own User collection
    // rather than using the official NextAuth Mongo adapter, that
    // find-or-create + linking logic has to happen here explicitly.
    async signIn({ user, account }) {
      if (account?.provider === "google" || account?.provider === "facebook") {
        await connectDB();

        let existingUser = await User.findOne({ email: user.email });

        if (!existingUser) {
          // DB Design doc specifies password_hash as nullable for
          // social-login-only accounts; models/User.js still marks
          // `password` required (Step 2/Database work to relax that).
          // A random, never-disclosed password satisfies the schema in the
          // meantime — this account can only ever sign in via the provider.
          existingUser = await User.create({
            name: user.name || "NovaMart Customer",
            email: user.email,
            password: crypto.randomBytes(24).toString("hex"),
            image: user.image || "",
            isVerified: true, // the provider has already verified this email
          });
        } else if (!existingUser.isVerified) {
          existingUser.isVerified = true;
          await existingUser.save();
        }

        user.id = existingUser._id.toString();
        user.role = existingUser.role;
        user.subRole = existingUser.subRole;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.subRole = user.subRole;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.subRole = token.subRole;
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/login",
    error: "/auth/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);