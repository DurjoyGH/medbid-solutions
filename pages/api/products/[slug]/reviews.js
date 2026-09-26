import dbConnect from "@/lib/mongodb";
import Review from "@/models/Review";
import Order from "@/models/Order";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  await dbConnect();

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session || !session.user) {
      return res.status(401).json({ message: "You must be logged in to submit a review." });
    }

    const { slug: productId } = req.query;
    const { rating, text } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "A valid star rating (1-5) is required." });
    }

    // Purchase verification: User must have purchased this product
    // We check for any order containing this product by this user
    const order = await Order.findOne({
      user: session.user.id,
      "items.product": productId
    }).sort({ placedAt: -1 });

    if (!order) {
      return res.status(403).json({ message: "You can only review products you have purchased." });
    }



    // Create the review
    const review = await Review.create({
      user: session.user.id,
      product: productId,
      order: order._id,
      rating,
      reviewText: text || "",
      status: "Approved"
    });

    return res.status(201).json({ message: "Review submitted successfully!", review });
  } catch (error) {
    console.error("Submit Review Error:", error);
    // Handle Mongo duplicate key error just in case of race condition from old indexes
    if (error.code === 11000) {
      return res.status(500).json({ message: "Database index is still updating, please try again in a few seconds." });
    }
    return res.status(500).json({ message: "An error occurred while submitting your review." });
  }
}
