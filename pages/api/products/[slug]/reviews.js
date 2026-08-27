import dbConnect from '@/lib/mongodb';
import Review from '@/models/Review';
import User from '@/models/User';
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  await dbConnect();
  
  const { slug: id } = req.query; // product id passed in URL
  const { rating, text } = req.body;

  try {
    const user = await User.findById(session.user.id);
    let city = 'Dhaka';
    if (user?.addresses?.length > 0) {
      const defaultAddr = user.addresses.find(a => a.isDefault) || user.addresses[0];
      if (defaultAddr.city) city = defaultAddr.city;
    }

    const newReview = await Review.create({
      product: id,
      user: session.user.id,
      name: session.user.name || 'User',
      initials: session.user.name ? session.user.name.charAt(0).toUpperCase() : 'U',
      city,
      rating: Number(rating),
      text,
      verified: true, // assume verified for simplicity unless told otherwise
    });

    return res.status(201).json(newReview);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
