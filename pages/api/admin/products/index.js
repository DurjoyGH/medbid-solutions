// pages/api/admin/products/index.js
import dbConnect from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import Inventory from '@/models/Inventory';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import AuditLog from '@/models/AuditLog';
import { requireAdmin } from '@/lib/auth/rbac';
import { slugify } from '@/lib/utils/slugify';
import { generateSku } from '@/lib/utils/generateSku';
import { validateProduct, variantSkuFor, isBaseSize } from '@/lib/products/validation';
import { findProductConflicts } from '@/lib/products/conflicts';

export default async function handler(req, res) {
  const session = await requireAdmin(req, res, 'Products');
  if (!session) return;
  await dbConnect();

  if (req.method === 'GET') {
    const { search = '', status = 'all', page = 1, limit = 20 } = req.query;
    const match = {};
    if (status !== 'all') match.status = status;
    if (search) match.$or = [{ name: new RegExp(search, 'i') }, { sku: new RegExp(search, 'i') }];

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(match).populate('category', 'name slug').populate('brand', 'name slug')
        .sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Product.countDocuments(match),
    ]);

    const productIds = products.map((p) => p._id);
    const variants = await ProductVariant.find({ product: { $in: productIds } }).lean();
    const inventories = await Inventory.find({ variant: { $in: variants.map((v) => v._id) } }).lean();
    const invByVariant = Object.fromEntries(inventories.map((i) => [i.variant.toString(), i]));
    const sizesByProduct = {};
    for (const v of variants) {
      const pid = v.product.toString();
      (sizesByProduct[pid] ||= []).push({ size: v.size, quantity: invByVariant[v._id.toString()]?.availableQuantity ?? 0 });
    }

    return res.status(200).json({
      products: products.map((p) => ({ 
        ...p, 
        price: p.price?.toString ? parseFloat(p.price.toString()) : p.price,
        salePrice: p.salePrice?.toString ? parseFloat(p.salePrice.toString()) : p.salePrice,
        sizes: sizesByProduct[p._id.toString()] || [] 
      })),
      total, page: Number(page), totalPages: Math.max(Math.ceil(total / limit), 1),
    });
  }

  if (req.method === 'POST') {
    const body = req.body;
    const name = String(body.name || '').trim();
    const sku = String(body.sku || '').trim();
    const status = body.status || 'Draft';
    const slug = body.slug || slugify(name);

    const values = { ...body, name, sku, status };
    const errors = { ...validateProduct(values), ...(await findProductConflicts({ ...values, slug }, null)) };
    // A blank SKU is generated below, so it is not an error here.
    if (!sku) delete errors.sku;
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: Object.values(errors)[0], errors });
    }

    const category = await Category.findById(body.categoryId);
    const rootCategoryId = category.parentCategory || category._id;
    const brand = await Brand.findById(body.brandId);
    const productSku = sku || await generateSku((await Category.findById(rootCategoryId)).slug);

    const product = await Product.create({
      name, slug, sku: productSku,
      category: category._id, rootCategory: rootCategoryId, brand: brand._id,
      price: body.price, salePrice: body.salePrice || null, weight: body.weight || null,
      description: body.description || [], shortDescription: body.shortDescription || [],
      materials: body.materials || [], care: body.care || [], specifications: body.specifications || [],
      benefits: body.benefits || [], useCases: body.useCases || [],
      sizeGuide: body.sizeGuide || { headers: [], rows: [], tips: '' },
      estimatedDelivery: body.estimatedDelivery || '', shippingNotice: body.shippingNotice || '', returnPolicy: body.returnPolicy || '',
      colors: body.colors || [],
      images: (body.images || []).map((url, i) => ({ url, displayOrder: i })),
      status, isNew: !!body.isNew, isBestSeller: !!body.isBestSeller,
    });

    // One ProductVariant per size (color stays a presentational, non-stock-
    // tracked Product field) — see the top-of-response note on scoping.
    for (const s of body.sizes || []) {
      const sizeName = typeof s === 'string' ? s : s.size;
      const quantity = typeof s === 'string' ? 0 : Number(s.quantity) || 0;
      
      const variantSku = variantSkuFor(productSku, sizeName);
      const variant = await ProductVariant.create({ product: product._id, sku: variantSku, size: isBaseSize(sizeName) ? null : sizeName, color: null });
      await Inventory.create({ variant: variant._id, sku: variantSku, availableQuantity: quantity });
    }

    await AuditLog.create({
      adminUser: session.user.id, action: 'product.created', targetEntity: 'Product', targetId: product.sku,
      previousValue: null, newValue: { name: product.name, status: product.status },
    });

    return res.status(201).json(product);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}