import dbConnect from "@/lib/dbConnect";
import Message from "@/models/Message";
import { sendContactReplyEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  await dbConnect();
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end();
  }

  try {
    const { id } = req.query;
    const { replyMessage, adminEmail } = req.body;

    const message = await Message.findById(id);
    if (!message) return res.status(404).json({ error: "Message not found" });

    await sendContactReplyEmail(message.email, message.name, message.subject, message.message, replyMessage);

    message.status = 'replied';
    message.adminReply = replyMessage;
    message.repliedBy = adminEmail || "Admin";
    await message.save();

    return res.status(200).json({ success: true, message });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
