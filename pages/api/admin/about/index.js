import dbConnect from "@/lib/dbConnect";
import About from "@/models/About";
import { requireAdmin } from "@/lib/auth/rbac";

export default async function handler(req, res) {
  if (!(await requireAdmin(req, res, "Policies & FAQs"))) return;

  await dbConnect();
  
  if (req.method === "GET") {
    let about = await About.findOne({});
    if (!about) {
      about = await About.create({ content: "Welcome to MedBid Solutions. Tell your story here..." });
    }
    return res.status(200).json(about);
  }

  if (req.method === "PUT") {
    try {
      let about = await About.findOne({});
      if (!about) {
        about = await About.create({ content: req.body.content });
      } else {
        about.content = req.body.content;
        await about.save();
      }
      return res.status(200).json(about);
    } catch (err) {
      return res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
  }

  res.setHeader("Allow", ["GET", "PUT"]);
  return res.status(405).end();
}
