import dbConnect from "@/lib/mongodb";
import LoginActivity from "@/models/LoginActivity";
import AuditLog from "@/models/AuditLog";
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

    const [loginDocs, auditDocs] = await Promise.all([
      LoginActivity.find({}).sort({ createdAt: -1 }).limit(1000).lean(),
      AuditLog.find({}).populate("adminUser", "name").sort({ createdAt: -1 }).limit(1000).lean()
    ]);

    const loginActivity = loginDocs.map((l) => ({
      id: l._id.toString(),
      email: l.email,
      ipAddress: l.ipAddress || 'Unknown',
      browser: l.browser || 'Unknown',
      os: l.os || 'Unknown',
      deviceType: l.deviceType || 'Unknown',
      success: l.success,
      reason: l.reason,
      createdAt: l.createdAt
    }));

    const actionLogs = auditDocs.map((a) => ({
      id: a._id.toString(),
      adminName: a.adminUser ? a.adminUser.name : "System",
      action: a.action,
      targetEntity: a.targetEntity,
      targetId: a.targetId,
      previousValue: a.previousValue,
      newValue: a.newValue,
      createdAt: a.createdAt
    }));

    return res.status(200).json({ loginActivity, actionLogs });
  } catch (err) {
    console.error("Audit Logs API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
