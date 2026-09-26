import dbConnect from "@/lib/mongodb";
import ContactInquiry from "@/models/ContactInquiry";
import AdminUser from "@/models/AdminUser";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const inquiries = await ContactInquiry.find({})
      .populate("assignedTo", "name")
      .populate("replies.by", "name")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = inquiries.map((i) => ({
      id: i._id.toString(),
      name: i.name,
      email: i.email,
      phone: i.phone,
      subject: i.subject,
      message: i.message,
      status: i.status,
      assignedTo: i.assignedTo ? i.assignedTo.name : null,
      replies: i.replies.map((r) => ({
        by: r.by ? r.by.name : "Admin",
        message: r.message,
        at: r.at,
      })),
      createdAt: i.createdAt,
    }));

    return res.status(200).json(formatted);
  } catch (err) {
    console.error("Contact API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
