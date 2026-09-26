import dbConnect from "@/lib/mongodb";
import Policy from "@/models/Policy";
import Faq from "@/models/Faq";
import About from "@/models/About";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import { initialPolicies, initialFaqs, initialAbout } from "@/data/admin/policiesData";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "PUT") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.accountType !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.method === "GET") {
      // Seed if empty
      let policies = await Policy.find({}).lean();
      const existingKeys = policies.map(p => p.key);
      const missingPolicies = initialPolicies.filter(p => !existingKeys.includes(p.id));
      
      if (missingPolicies.length > 0) {
        const newPolicies = await Policy.insertMany(missingPolicies.map(p => ({
          key: p.id, title: p.title, route: p.route, content: p.content
        })));
        policies = [...policies, ...newPolicies.map(p => p.toObject())];
      }

      let faqs = await Faq.find({}).sort({ displayOrder: 1 }).lean();

      let about = await About.findOne({}).lean();
      if (!about) {
        about = await About.create(initialAbout);
      }

      return res.status(200).json({
        policies: policies.map(p => ({ id: p.key, title: p.title, route: p.route, content: p.content, lastUpdated: p.updatedAt ? new Date(p.updatedAt).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10) })),
        faqs: faqs.map(f => ({ id: f._id.toString(), question: f.question, answer: f.answer, category: f.category, order: f.displayOrder, isActive: f.isActive })),
        about
      });
    }

    if (req.method === "PUT") {
      const { type, data } = req.body;
      
      if (type === 'policy') {
        const p = await Policy.findOneAndUpdate(
          { key: data.id },
          { content: data.content },
          { new: true }
        );
        return res.status(200).json(p);
      } else if (type === 'about') {
        let about = await About.findOne({});
        if (!about) about = new About(data);
        else about.set(data);
        await about.save();
        return res.status(200).json(about);
      }
      
      return res.status(400).json({ message: "Invalid type" });
    }
  } catch (err) {
    console.error("Policies API Error:", err);
    return res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
}
