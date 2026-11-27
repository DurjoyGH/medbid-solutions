import dbConnect from "@/lib/dbConnect";
import Policy from "@/models/Policy";
import { requireAdmin } from "@/lib/auth/rbac";

export default async function handler(req, res) {
  if (!(await requireAdmin(req, res, "Policies & FAQs"))) return;

  const { id } = req.query;
  await dbConnect();

  if (req.method === "GET") {
    try {
      const policy = await Policy.findById(id);
      if (!policy) return res.status(404).json({ error: "Policy not found." });
      return res.status(200).json(policy);
    } catch (err) {
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  }

  if (req.method === "PUT") {
    try {
      const { title, slug, content } = req.body;
      const policy = await Policy.findByIdAndUpdate(
        id,
        { title, slug, content },
        { new: true, runValidators: true }
      );
      if (!policy) return res.status(404).json({ error: "Policy not found." });
      return res.status(200).json(policy);
    } catch (err) {
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  }

  if (req.method === "DELETE") {
    try {
      const deleted = await Policy.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: "Policy not found." });
      return res.status(200).json({ message: "Policy deleted successfully." });
    } catch (err) {
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).end();
}
