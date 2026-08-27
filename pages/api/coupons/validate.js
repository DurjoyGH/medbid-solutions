import dbConnect from "@/lib/mongodb";
import Coupon from "@/models/Coupon";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { code, subtotal } = req.body;
  
  if (!code) return res.status(400).json({ error: "Coupon code is required" });

  await dbConnect();

  try {
    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });

    if (!coupon) return res.status(404).json({ error: "Invalid coupon code" });
    if (coupon.status !== "Active") return res.status(400).json({ error: "This coupon is no longer active" });
    
    // Check expiry
    if (coupon.expiry) {
      const expiryDate = new Date(coupon.expiry);
      if (new Date() > expiryDate) {
        return res.status(400).json({ error: "This coupon has expired" });
      }
    }
    
    // Check usage limit
    if (coupon.usageLimit > 0 && coupon.used >= coupon.usageLimit) {
      return res.status(400).json({ error: "This coupon usage limit has been reached" });
    }

    // Check min order
    if (coupon.minOrder > 0 && subtotal < coupon.minOrder) {
      return res.status(400).json({ error: `Minimum order of ৳${coupon.minOrder} required for this coupon` });
    }

    // Return success
    return res.status(200).json({
      success: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value
      }
    });
  } catch (error) {
    return res.status(500).json({ error: "Server error validating coupon" });
  }
}
