import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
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
  ],

  session: { strategy: "jwt" },

  callbacks: {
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