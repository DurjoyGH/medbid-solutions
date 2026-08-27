import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read', 'replied'], default: 'unread' },
  adminReply: { type: String, default: null },
  repliedBy: { type: String, default: null }
}, { timestamps: true });

if (mongoose.models.Message) {
  delete mongoose.models.Message;
}
export default mongoose.model('Message', messageSchema);
