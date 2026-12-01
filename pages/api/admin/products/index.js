// The product list (GET, a page at a time) and creating a product (POST).
// GET ?search&status&page&limit
import Brand from '@/models/Brand';
import Category from '@/models/Category';
import Inventory from '@/models/Inventory';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import { adminRoute, HttpError } from '@/lib/api/adminRoute';
import { recordAudit } from '@/lib/audit';
import { cleanProductBody, STATUSES } from '@/lib/products/clean';
import { findProductConflicts } from '@/lib/products/conflicts';
import { createProduct } from '@/lib/products/createProduct';
import { validateProduct } from '@/lib/products/validation';
import { generateSku } from '@/lib/utils/generateSku';
import { slugify } from '@/lib/utils/slugify';
import { escapeRegex } from '@/utils/escapeRegex';
import { pageWindow } from '@/utils/pagination';

// Query values may arrive as arrays; only a single string is ever used.
const param = (value) => (typeof value === 'string' ? value.trim() : '');

export default adminRoute('Products', {
  async GET(req, res) {
    const search = param(req.query.search).slice(0, 100);
    const status = param(req.query.status) || 'all';
    if (status !== 'all' && !STATUSES.includes(status)) throw new HttpError(400, 'Unknown status.');

    const base = search ? { $or: [{ name: new RegExp(escapeRegex(search), 'i') }, { sku: new RegExp(escapeRegex(search), 'i') }] } : {};
    const match = status === 'all' ? base : { ...base, status };

    const [total, countRows] = await Promise.all([
      Product.countDocuments(match),
      Product.aggregate([{ $match: base }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    ]);
    const counts = { all: 0 };
    for (const row of countRows) {
      counts[row._id] = row.n;
      counts.all += row.n;
    }

    const { page, pageSize, totalPages, start } = pageWindow(req.query, total);
    const products = await Product.find(match)
      .select('name slug sku category brand price salePrice status isNew announcedAt images')
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .sort({ createdAt: -1, _id: -1 })
      .skip(start)
      .limit(pageSize)
      .lean();

    // Stock of a product is the total over its sizes.
    const variants = await ProductVariant.find({ product: { $in: products.map((p) => p._id) } }).select('product').lean();
    const stockRows = await Inventory.aggregate([
      { $match: { variant: { $in: variants.map((v) => v._id) } } },
      { $group: { _id: '$variant', stock: { $sum: '$availableQuantity' } } },
    ]);
    const stockOf = new Map(stockRows.map((row) => [String(row._id), row.stock]));
    const stockByProduct = new Map();
    for (const variant of variants) {
      stockByProduct.set(String(variant.product), (stockByProduct.get(String(variant.product)) || 0) + (stockOf.get(String(variant._id)) || 0));
    }

    return res.status(200).json({
      items: products.map((p) => ({
        _id: String(p._id),
        name: p.name,
        sku: p.sku,
        category: p.category ? { name: p.category.name } : null,
        brand: p.brand ? { name: p.brand.name } : null,
        price: Number(String(p.price)),
        salePrice: p.salePrice == null ? null : Number(String(p.salePrice)),
        status: p.status,
        isNew: Boolean(p.isNew),
        announcedAt: p.announcedAt || null,
        image: p.images?.[0]?.url || '',
        stock: stockByProduct.get(String(p._id)) ?? 0,
      })),
      total, page, pageSize, totalPages, counts,
    });
  },

  async POST(req, res, session) {
    const fields = cleanProductBody(req.body);
    // The web address is made from the name; it is never taken from the request.
    const values = { ...fields, status: fields.status || 'Draft', isNew: fields.isNew ?? false, isBestSeller: fields.isBestSeller ?? false };
    const slug = slugify(values.name || '');

    const errors = { ...validateProduct(values), ...(await findProductConflicts({ ...values, slug }, null)) };
    // A blank SKU is generated below, so it is not an error here.
    if (!values.sku) delete errors.sku;
    if (Object.keys(errors).length) throw new HttpError(400, Object.values(errors)[0], errors);

    const [category, brand] = await Promise.all([Category.findById(values.categoryId).lean(), Brand.findById(values.brandId).lean()]);
    if (!category || !brand) throw new HttpError(400, 'The category or brand no longer exists.', { categoryId: !category ? 'This category no longer exists.' : undefined, brandId: !brand ? 'This brand no longer exists.' : undefined });
    const rootCategoryId = category.parentCategory || category._id;
    const sku = values.sku || (await generateSku((await Category.findById(rootCategoryId).select('slug').lean()).slug));

    let product;
    try {
      product = await createProduct({
        name: values.name, slug, sku,
        category: category._id, rootCategory: rootCategoryId, brand: brand._id,
        price: values.price, salePrice: values.salePrice ?? null, weight: values.weight ?? null,
        description: values.description || [], shortDescription: values.shortDescription || [],
        materials: values.materials || [], care: values.care || [], specifications: values.specifications || [],
        benefits: values.benefits || [], useCases: values.useCases || [],
        sizeGuide: values.sizeGuide || { headers: [], rows: [], tips: '' },
        estimatedDelivery: values.estimatedDelivery || '', shippingNotice: values.shippingNotice || '', returnPolicy: values.returnPolicy || '',
        colors: values.colors || [],
        images: (values.images || []).map((url, i) => ({ url, displayOrder: i })),
        status: values.status, isNew: values.isNew, isBestSeller: values.isBestSeller,
      }, values.sizes || []);
    } catch (err) {
      // Someone else saved the same name or SKU a moment ago.
      if (err.code === 11000) throw new HttpError(409, 'A product with this name or SKU already exists.', { name: 'A product with this name or SKU already exists.' });
      throw err;
    }

    await recordAudit(session, 'product.created', 'Product', product.sku, null, { name: product.name, status: product.status, price: values.price });
    return res.status(201).json(product);
  },
});
