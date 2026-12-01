// lib/products/form.js — the wizard's form state and how it maps to the API.
import { DEFAULT_ESTIMATED_DELIVERY, DEFAULT_SHIPPING_NOTICE, DEFAULT_RETURN_POLICY } from '@/data/admin/catalogTaxonomy';
import { NO_SIZE, isBaseSize } from './validation';
import { toParagraph } from '@/utils/lines';

const emptySizeGuide = () => ({ headers: ['Option', 'Details'], rows: [['', '']], tips: '' });

export const emptyForm = {
  name: '', sku: '',
  rootCategoryId: '', categoryId: '', brandId: '',
  price: '', salePrice: '',
  description: '', shortDescription: '', materials: '', care: '', specifications: '',
  benefits: '', useCases: '',
  sizeGuide: emptySizeGuide(),
  estimatedDelivery: DEFAULT_ESTIMATED_DELIVERY, shippingNotice: DEFAULT_SHIPPING_NOTICE, returnPolicy: DEFAULT_RETURN_POLICY,
  status: 'Active', colors: [], sizes: [], hasSizes: true, baseQuantity: 0, loadedBaseQuantity: null, images: [], isNew: false, isBestSeller: false,
};

const emptySnapshot = JSON.stringify(emptyForm);

/** True while nothing has been entered, so there is nothing worth saving. */
export const isPristineForm = (form) => JSON.stringify(form) === emptySnapshot;

const toLines = (value) => (typeof value === 'string' ? value.split('\n').filter(Boolean) : value || []);
const toText = (value) => (Array.isArray(value) ? value.join('\n') : value || '');

export function buildPayload(form) {
  return {
    name: form.name.trim(),
    sku: form.sku.trim(),
    categoryId: form.categoryId,
    brandId: form.brandId,
    price: form.price === '' ? null : Number(form.price),
    salePrice: form.salePrice === '' || form.salePrice == null ? null : Number(form.salePrice),
    description: toLines(form.description),
    // One paragraph, kept as a single item.
    shortDescription: [toParagraph(form.shortDescription)].filter(Boolean),
    materials: toLines(form.materials),
    care: toLines(form.care),
    specifications: toLines(form.specifications),
    benefits: toLines(form.benefits),
    useCases: toLines(form.useCases),
    sizeGuide: form.sizeGuide,
    estimatedDelivery: form.estimatedDelivery,
    shippingNotice: form.shippingNotice,
    returnPolicy: form.returnPolicy,
    colors: form.colors,
    images: form.images,
    status: form.status,
    isNew: form.isNew,
    isBestSeller: form.isBestSeller,
    // `loaded` is the stock the form was opened with, so the server can apply only the change made here.
    sizes: form.hasSizes ? form.sizes : [{ size: NO_SIZE, quantity: form.baseQuantity, loaded: form.loadedBaseQuantity ?? undefined }],
  };
}

/** Turns an API product (with `sizes`) back into form state. */
export function productToForm(product, categories) {
  const sizes = (product.sizes || []).filter((s) => !isBaseSize(s.size));
  const hasSizes = !product.sizes?.length || sizes.length > 0;
  // The category list nests each type inside its category; the form needs to know which one.
  const rootCategory = categories.find((c) => c.subcategories.some((s) => s._id === product.category)) || categories.find((c) => c._id === product.category);

  return {
    ...emptyForm,
    name: product.name,
    sku: product.sku,
    rootCategoryId: rootCategory?._id || '',
    categoryId: product.category,
    brandId: product.brand,
    price: String(product.price),
    salePrice: product.salePrice ? String(product.salePrice) : '',
    description: toText(product.description),
    shortDescription: toParagraph(product.shortDescription),
    materials: toText(product.materials),
    care: toText(product.care),
    specifications: toText(product.specifications),
    benefits: toText(product.benefits),
    useCases: toText(product.useCases),
    sizeGuide: product.sizeGuide?.headers?.length ? product.sizeGuide : emptySizeGuide(),
    estimatedDelivery: product.estimatedDelivery || '',
    shippingNotice: product.shippingNotice || '',
    returnPolicy: product.returnPolicy || '',
    status: product.status,
    colors: product.colors || [],
    sizes: sizes.map((s) => ({ size: s.size, quantity: s.quantity, loaded: s.quantity })),
    hasSizes,
    baseQuantity: hasSizes ? 0 : product.sizes[0].quantity,
    loadedBaseQuantity: hasSizes ? null : product.sizes[0].quantity,
    images: (product.images || []).map((img) => (typeof img === 'string' ? img : img.url)),
    isNew: Boolean(product.isNew),
    isBestSeller: Boolean(product.isBestSeller),
  };
}
