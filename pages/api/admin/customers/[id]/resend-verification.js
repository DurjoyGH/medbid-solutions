// Emails a new verification code to an unverified account.
import mongoose from 'mongoose';
import User from '@/models/User';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { setVerificationCode } from '@/lib/auth/otp';
import { sendVerificationEmail } from '@/lib/email/emails';
import { allowRequest } from '@/lib/security/rateLimit';

export default adminRoute('Customers', {
  async POST(req, res, session) {
    const { id } = req.query;
    const user = typeof id === 'string' && mongoose.isValidObjectId(id) ? await User.findById(id).select('+verificationCode +verificationCodeExpiresAt +verificationAttempts email isVerified') : null;
    if (!user) throw new HttpError(404, 'Customer not found.');
    if (user.isVerified) throw new HttpError(400, 'This customer is already verified.');
    if (!user.email) throw new HttpError(400, 'This account has no email address.');

    // The same limits as the customer's own "resend", so an inbox cannot be flooded.
    if (!(await allowRequest(res, [['codeEmailShort', user.email], ['codeEmailDaily', user.email]]))) return undefined;

    const code = setVerificationCode(user);
    await user.save();
    try {
      await sendVerificationEmail(user.email, code);
    } catch (err) {
      console.error('Verification email failed:', err.message);
      throw new HttpError(502, 'The email could not be sent. Please try again later.');
    }

    await recordAudit(session, 'customer.verification_resent', 'User', user.email);
    return res.status(200).json({ message: `Verification code sent to ${user.email}.` });
  },
});
