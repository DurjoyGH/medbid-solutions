// Marks an account's email as verified, for when the customer cannot receive the code.
import mongoose from 'mongoose';
import User from '@/models/User';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';

export default adminRoute('Customers', {
  async PUT(req, res, session) {
    const { id } = req.query;
    const user = typeof id === 'string' && mongoose.isValidObjectId(id) ? await User.findById(id).select('email isVerified').lean() : null;
    if (!user) throw new HttpError(404, 'Customer not found.');
    if (user.isVerified) throw new HttpError(400, 'This customer is already verified.');

    // updateOne, so the whole account is not rewritten; the pending code is dropped.
    await User.updateOne(
      { _id: user._id, isVerified: { $ne: true } },
      { $set: { isVerified: true }, $unset: { verificationCode: '', verificationCodeExpiresAt: '' } }
    );
    await recordAudit(session, 'customer.verified', 'User', user.email || id, { isVerified: false }, { isVerified: true });
    return res.status(200).json({ isVerified: true });
  },
});
