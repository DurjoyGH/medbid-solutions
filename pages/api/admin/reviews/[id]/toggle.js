import dbConnect from '@/lib/mongodb';
import Review from '@/models/Review';
import { requireAdmin } from '@/lib/auth/rbac';

export default async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end();

  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;

  await dbConnect();
  
  const { id } = req.query; // review id
  const { isHidden } = req.body;

  try {
    const status = isHidden ? 'Rejected' : 'Approved';
    const updatedReview = await Review.findByIdAndUpdate(
      id,
      { 
        status,
        $push: {
          moderationHistory: {
            action: isHidden ? 'Rejected' : 'Approved',
            actor: session.user.id,
            note: 'Toggled visibility from product page',
            at: new Date()
          }
        }
      },
      { new: true }
    );
    
    if (!updatedReview) {
      return res.status(404).json({ error: "Review not found" });
    }

    // Save to trigger pre/post save hooks (like updating product avg rating)
    const doc = await Review.findById(id);
    if (doc) await doc.save();

    return res.status(200).json(updatedReview);
  } catch (error) {
    return res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
