import dbConnect from '@/lib/mongodb';
import Review from '@/models/Review';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end();

  const session = await getServerSession(req, res, authOptions);
  if (!session || session.user.role !== 'admin') {
    return res.status(401).json({ error: "Unauthorized" });
  }

  await dbConnect();
  
  const { id } = req.query; // review id
  const { isHidden } = req.body;

  try {
    const updatedReview = await Review.findByIdAndUpdate(
      id,
      { isHidden },
      { new: true }
    );
    
    if (!updatedReview) {
      return res.status(404).json({ error: "Review not found" });
    }

    return res.status(200).json(updatedReview);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
