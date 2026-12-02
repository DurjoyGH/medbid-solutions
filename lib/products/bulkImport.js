// lib/products/bulkImport.js — server-side checks for imported rows. Nothing
// the browser sends is trusted: every row is rebuilt and validated here.
import { toParagraph } from '@/utils/lines';
import Brand from '@/models/Brand';
import Category from '@/models/Category';
import { DEFAULT_ESTIMATED_DELIVERY, DEFAULT_SHIPPING_NOTICE, DEFAULT_RETURN_POLICY } from '@/data/admin/catalogTaxonomy';
import { slugify } from '@/lib/utils/slugify';
import { EXAMPLE_SKU_PREFIX, parseStock } from './bulkCsv';
import { findProductConflicts } from './conflicts';
import { validateProduct, variantSkuFor } from './validation';

const MAX_LENGTH = { name: 200, sku: 64 };
const MAX_CELL_LENGTH = 5000;

// Only strings are read, so a crafted request cannot smuggle in query objects.
const cell = (row, key) => (typeof row?.[key] === 'string' ? row[key].trim() : '');
const list = (row, key) => cell(row, key).split('|').map((item) => item.trim()).filter(Boolean);
const keyOf = (name) => String(name).trim().toLowerCase();

/**
 * @returns {Promise<object[]>} One entry per row: { line, name, sku, errors, preview, fields, sizes }.
 */
export async function checkRows(rows, rootCategory) {
  const [types, brands] = await Promise.all([
    Category.find({ parentCategory: rootCategory._id }).select('name').lean(),
    Brand.find({ isActive: true }).select('name').lean(),
  ]);
  const typeByName = new Map(types.map((t) => [keyOf(t.name), t]));
  const brandByName = new Map(brands.map((b) => [keyOf(b.name), b]));

  // Rows must not clash with each other either.
  const namesInFile = new Set();
  const skusInFile = new Set();
  const results = [];

  for (const [index, row] of rows.entries()) {
    const line = Number.isInteger(row?.line) ? row.line : index + 2;
    const name = cell(row, 'name');
    const sku = cell(row, 'sku');
    const priceText = cell(row, 'price');
    const salePriceText = cell(row, 'salePrice');
    const typeName = cell(row, 'type');
    const brandName = cell(row, 'brand');
    const stockText = cell(row, 'stock');

    const type = typeByName.get(keyOf(typeName));
    const brand = brandByName.get(keyOf(brandName));
    const sizes = parseStock(stockText);

    const errors = validateProduct({
      name,
      sku,
      price: priceText,
      salePrice: salePriceText,
      categoryId: type?._id,
      brandId: brand?._id,
      status: 'Draft',
      sizes: sizes || undefined,
    });

    // Clearer messages than the form's, since there is no field to look at.
    if (errors.price && priceText && !Number.isFinite(Number(priceText))) errors.price = 'Price must be a number, without commas or "৳".';
    if (!typeName) errors.categoryId = 'Type is required.';
    else if (!type) errors.categoryId = `Type "${typeName}" is not in ${rootCategory.name}.`;
    if (!brandName) errors.brandId = 'Brand is required.';
    else if (!brand) errors.brandId = `Brand "${brandName}" does not exist or is inactive.`;
    if (!stockText) errors.sizes = 'Stock is required.';
    else if (!sizes) errors.sizes = 'Stock must be a whole number, or pairs like "Small:10|Large:5".';

    if (name.length > MAX_LENGTH.name) errors.name = `Name is longer than ${MAX_LENGTH.name} characters.`;
    if (sku.length > MAX_LENGTH.sku) errors.sku = `SKU is longer than ${MAX_LENGTH.sku} characters.`;
    if (sku.toUpperCase().startsWith(EXAMPLE_SKU_PREFIX)) errors.sku = 'This is a template example row. Delete it or replace it.';
    if (Object.keys(row || {}).some((key) => cell(row, key).length > MAX_CELL_LENGTH)) errors.cells = `A cell is longer than ${MAX_CELL_LENGTH} characters.`;

    // Existing products: only ask once the row's own values make sense.
    if (!errors.name && !errors.sku) {
      Object.assign(errors, await findProductConflicts({ name, sku, sizes: errors.sizes ? undefined : sizes }));
    }

    const slug = slugify(name);
    const rowSkus = sku ? [...new Set([sku, ...(sizes || []).map((s) => variantSkuFor(sku, s.size))])] : [];
    if (slug && namesInFile.has(slug)) errors.name = 'This name appears more than once in the file.';
    if (rowSkus.some((value) => skusInFile.has(value))) errors.sku = 'This SKU appears more than once in the file.';
    if (slug) namesInFile.add(slug);
    rowSkus.forEach((value) => skusInFile.add(value));

    const valid = Object.keys(errors).length === 0;

    results.push({
      line,
      name,
      sku,
      errors: [...new Set(Object.values(errors))],
      preview: valid ? { type: type.name, brand: brand.name, price: Number(priceText), sizes } : null,
      sizes: valid ? sizes : null,
      fields: valid
        ? {
            name,
            slug,
            sku,
            category: type._id,
            rootCategory: rootCategory._id,
            brand: brand._id,
            price: Number(priceText),
            salePrice: salePriceText ? Number(salePriceText) : null,
            colors: list(row, 'colors'),
            shortDescription: [toParagraph(list(row, 'shortDescription'))].filter(Boolean),
            description: list(row, 'description'),
            materials: list(row, 'materials'),
            specifications: list(row, 'specifications'),
            care: list(row, 'care'),
            benefits: list(row, 'benefits'),
            useCases: list(row, 'useCases'),
            // The same starting values "Add Product" fills in.
            estimatedDelivery: DEFAULT_ESTIMATED_DELIVERY,
            shippingNotice: DEFAULT_SHIPPING_NOTICE,
            returnPolicy: DEFAULT_RETURN_POLICY,
            status: 'Draft', // reviewed, given photos and activated by an admin
            isNew: true, // a new product is a new arrival, as in "Add Product"
          }
        : null,
    });
  }

  return results;
}
