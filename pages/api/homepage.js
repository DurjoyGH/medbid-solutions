import dbConnect from "@/lib/mongodb";
import Homepage from "@/models/Homepage";
import Category from "@/models/Category";
import Product from "@/models/Product";
import Brand from "@/models/Brand";
import BlogPost from "@/models/BlogPost";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }
  await dbConnect();

  try {
    const hp = await Homepage.getSingleton();
    
    // Fetch all active categories to merge with categorySelection
    const allCategories = await Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
    
    const mergedCategories = hp.categorySelection
      .filter(sel => sel.visible)
      .map(sel => {
        const cat = allCategories.find(c => c._id.toString() === sel.category.toString());
        if (!cat) return null;
        return {
          id: cat._id.toString(),
          title: cat.name,
          href: `/shop?category=${cat.slug}`,
          image: sel.image || '',
          order: sel.order || 0
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.order - b.order);

    const [bestSellers, newArrivals, brandsList, latestPosts] = await Promise.all([
      Product.find({ isBestSeller: true, status: 'Active' })
        .populate('brand')
        .populate('category')
        .limit(4).lean(),
      Product.find({ isNew: true, status: 'Active' })
        .populate('brand')
        .populate('category')
        .limit(4).lean(),
      Brand.find({ isActive: true }).select('name slug logo').lean(),
      BlogPost.find({ status: 'Published' }).sort({ publishedAt: -1 }).limit(4).lean()
    ]);

    const formatProduct = p => {
      return {
        id: p._id.toString(),
        slug: p.slug,
        name: p.name,
        brand: typeof p.brand === 'object' && p.brand ? p.brand.name : (p.brand || ''),
        price: p.price,
        salePrice: p.salePrice || null,
        isNew: p.isNew || false,
        isBestSeller: p.isBestSeller || false,
        images: p.images?.map(i => typeof i === 'object' ? i.url : i) || [],
        status: p.status,
      }
    };

    return res.status(200).json({
      announcement: hp.announcement,
      hero: hp.hero,
      heroQuickLinks: hp.heroQuickLinks,
      heroStats: hp.heroStats,
      dealsPromo: hp.dealsPromo,
      trustBadges: hp.trustBadges,
      categories: mergedCategories,
      bestSellers: bestSellers.map(formatProduct),
      newArrivals: newArrivals.map(formatProduct),
      brands: brandsList.map(b => ({ id: b._id.toString(), slug: b.slug, name: b.name, logo: b.logo || '' })),
      latestPosts: latestPosts.map(bp => ({ 
        id: bp._id.toString(), 
        title: bp.title, 
        slug: bp.slug, 
        category: bp.category,
        coverImage: bp.coverImage || '',
        publishedAt: bp.publishedAt,
        author: bp.author,
      }))
    });
  } catch (err) {
    console.error('Error fetching homepage:', err);
    return res.status(500).json({ message: 'Internal Server Error', error: err.message });
  }
}
