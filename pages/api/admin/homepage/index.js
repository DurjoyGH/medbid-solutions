// Reads (GET) and saves (PUT) the home page's words and pictures.
import dbConnect from '@/lib/mongodb';
import AdminUser from '@/models/AdminUser';
import Category from '@/models/Category';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { HOME_PAGE } from '@/lib/content/schema';
import { savePageContent } from '@/lib/content/save';
import { readHomeContent } from '@/lib/home/content';
import { getHomeData } from '@/lib/home/data';

export const config = { api: { bodyParser: { sizeLimit: '256kb' } } };

const brief = (products) => products.map((p) => ({ id: p.id, name: p.name, image: p.images[0] || '' }));

async function describe() {
  const { saved, content } = await readHomeContent();
  const [data, editor, roots] = await Promise.all([
    getHomeData(content),
    saved?.updatedBy ? AdminUser.findById(saved.updatedBy).select('name').lean() : null,
    Category.find({ isActive: true, parentCategory: null }).select('name slug').sort({ displayOrder: 1 }).lean(),
  ]);

  return {
    content,
    version: saved ? saved.updatedAt.toISOString() : null,
    updatedAt: saved?.updatedAt || null,
    updatedBy: editor?.name || null,
    options: { rootCategories: roots.map((c) => ({ value: c.slug, label: c.name })) },
    // What the automatic sections are showing right now.
    preview: {
      slides: brief(data.slides),
      newArrivals: brief(data.newArrivals),
      bestSellers: brief(data.bestSellers),
      categories: { name: data.categoryShelf.rootName, total: data.categoryShelf.total, subcategories: data.categoryShelf.subcategories },
      brands: data.brands.map((b) => b.name),
      articles: data.articles.map((a) => a.title),
    },
  };
}

export default adminRoute('Homepage & Banners', {
  async GET(req, res) {
    return res.status(200).json(await describe());
  },

  async PUT(req, res, session) {
    await dbConnect();
    const { content, version } = req.body || {};
    const slug = content?.categories?.category;
    if (slug && !(typeof slug === 'string' && (await Category.exists({ slug, parentCategory: null, isActive: true })))) {
      throw new HttpError(400, 'Please fix the highlighted fields.', { 'categories.category': 'Choose a category from the list.' });
    }

    const changed = await savePageContent({ page: HOME_PAGE, content, version, current: await readHomeContent(), session });

    // Rebuild the stored copy of the home page now. If that fails, it still
    // refreshes by itself within a minute.
    let live = true;
    if (changed) {
      try {
        await res.revalidate('/');
      } catch (err) {
        live = false;
        console.error('Home page was not rebuilt at once:', err);
      }
    }
    return res.status(200).json({ ...(await describe()), live });
  },
});
