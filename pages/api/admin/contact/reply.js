import dbConnect from "@/lib/mongodb";
import ContactInquiry from "@/models/ContactInquiry";
import AdminUser from "@/models/AdminUser";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import { sendContactReplyEmail } from "@/lib/email/emails";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { id, message } = req.body;
    if (!id || !message) return res.status(400).json({ message: "ID and message are required." });

    const inquiry = await ContactInquiry.findById(id);
    if (!inquiry) return res.status(404).json({ message: "Inquiry not found." });

    // Send the email
    await sendContactReplyEmail(
      inquiry.email,
      inquiry.name,
      inquiry.subject,
      inquiry.message,
      message
    );

    // Update the inquiry
    inquiry.replies.push({
      by: session.user.id,
      message,
      at: new Date()
    });

    if (!inquiry.assignedTo) {
      inquiry.assignedTo = session.user.id;
    }
    
    if (inquiry.status === "Open") {
      inquiry.status = "In Progress";
    }

    await inquiry.save();
    
    const populated = await ContactInquiry.findById(id)
      .populate("assignedTo", "name")
      .populate("replies.by", "name");

    return res.status(200).json({
      id: populated._id.toString(),
      name: populated.name,
      email: populated.email,
      phone: populated.phone,
      subject: populated.subject,
      message: populated.message,
      status: populated.status,
      assignedTo: populated.assignedTo ? populated.assignedTo.name : null,
      replies: populated.replies.map((r) => ({
        by: r.by ? r.by.name : "Admin",
        message: r.message,
        at: r.at,
      })),
      createdAt: populated.createdAt,
    });
  } catch (err) {
    console.error("Contact Reply API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
