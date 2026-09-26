import dbConnect from "@/lib/mongodb";
import ContactInquiry from "@/models/ContactInquiry";
import AdminUser from "@/models/AdminUser";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { id } = req.query;
    const { status, assignToMe } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (assignToMe) {
      updateData.assignedTo = session.user.id;
      if (!status) updateData.status = "In Progress";
    }

    const inquiry = await ContactInquiry.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    )
      .populate("assignedTo", "name")
      .populate("replies.by", "name");

    if (!inquiry) return res.status(404).json({ message: "Inquiry not found." });

    return res.status(200).json({
      id: inquiry._id.toString(),
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      message: inquiry.message,
      status: inquiry.status,
      assignedTo: inquiry.assignedTo ? inquiry.assignedTo.name : null,
      replies: inquiry.replies.map((r) => ({
        by: r.by ? r.by.name : "Admin",
        message: r.message,
        at: r.at,
      })),
      createdAt: inquiry.createdAt,
    });
  } catch (err) {
    console.error("Contact Update API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
